const express = require('express');
const cors = require('cors');
const path = require('path');
const {
  initDatabase,
  saveGeographicParam,
  getGeographicParams,
  getAncientSolarTerms,
  getAncientShichen,
  saveShadowSnapshot,
  getShadowSnapshots,
  deleteShadowSnapshot,
  savePrecisionAnalysis,
  getPrecisionAnalysis,
  SOLAR_TERMS_DATA
} = require('./database');

const app = express();
const PORT = process.env.PORT || 3003;
const NODE_ENV = process.env.NODE_ENV || 'development';

const PRESET_CITIES = [
  { name: '北京', lat: 39.9, lng: 116.4 },
  { name: '上海', lat: 31.2, lng: 121.5 },
  { name: '广州', lat: 23.1, lng: 113.3 },
  { name: '成都', lat: 30.7, lng: 104.1 },
  { name: '西安', lat: 34.3, lng: 108.9 },
  { name: '哈尔滨', lat: 45.8, lng: 126.6 },
  { name: '海口', lat: 20.0, lng: 110.3 },
  { name: '乌鲁木齐', lat: 43.8, lng: 87.6 }
];

const logger = {
  info: function(msg, data) {
    var timestamp = new Date().toISOString();
    var logMsg = '[' + timestamp + '] INFO: ' + msg;
    if (data !== undefined) logMsg += ' - ' + JSON.stringify(data);
    console.log(logMsg);
  },
  error: function(msg, err) {
    var timestamp = new Date().toISOString();
    var logMsg = '[' + timestamp + '] ERROR: ' + msg;
    if (err !== undefined) logMsg += ' - ' + err.message;
    console.error(logMsg);
  },
  warn: function(msg, data) {
    var timestamp = new Date().toISOString();
    var logMsg = '[' + timestamp + '] WARN: ' + msg;
    if (data !== undefined) logMsg += ' - ' + JSON.stringify(data);
    console.warn(logMsg);
  }
};

function successResponse(data, message) {
  return {
    success: true,
    code: 200,
    message: message || '操作成功',
    data: data,
    timestamp: new Date().toISOString()
  };
}

function errorResponse(message, code) {
  return {
    success: false,
    code: code || 500,
    message: message || '服务器内部错误',
    timestamp: new Date().toISOString()
  };
}

function validateLatitude(lat) {
  var num = parseFloat(lat);
  return !isNaN(num) && num >= -90 && num <= 90;
}

function validateLongitude(lng) {
  var num = parseFloat(lng);
  return !isNaN(num) && num >= -180 && num <= 180;
}

function validateHour(hour) {
  var num = parseFloat(hour);
  return !isNaN(num) && num >= 0 && num <= 24;
}

function validateSolarTermIndex(idx) {
  var num = parseInt(idx);
  return !isNaN(num) && num >= 0 && num <= 23;
}

function validateSnapshot(data) {
  var errors = [];
  if (!validateLatitude(data.latitude)) {
    errors.push('纬度格式错误或超出范围');
  }
  if (data.longitude !== undefined && !validateLongitude(data.longitude)) {
    errors.push('经度格式错误或超出范围');
  }
  if (!validateHour(data.hour)) {
    errors.push('时刻格式错误或超出范围');
  }
  if (!data.solarTerm || typeof data.solarTerm !== 'string') {
    errors.push('节气名称不能为空');
  }
  if (typeof data.shadowX !== 'number' || typeof data.shadowY !== 'number') {
    errors.push('晷影坐标不能为空');
  }
  if (typeof data.azimuth !== 'number' || typeof data.altitude !== 'number') {
    errors.push('太阳位置数据不能为空');
  }
  return errors;
}

function calculateSunPosition(latitude, hour, solarTermIndex) {
  var phi = latitude * Math.PI / 180;
  var deltaInfo = SOLAR_TERMS_DATA[solarTermIndex];
  var delta = deltaInfo.chi_wei * Math.PI / 180;
  var H = (hour - 12) * 15 * Math.PI / 180;

  var sinH = Math.sin(phi) * Math.sin(delta) + Math.cos(phi) * Math.cos(delta) * Math.cos(H);
  var altitude = Math.asin(Math.max(-1, Math.min(1, sinH)));

  var cosA = (Math.sin(delta) - Math.sin(phi) * sinH) / (Math.cos(phi) * Math.cos(altitude));
  var azimuth = Math.acos(Math.max(-1, Math.min(1, cosA)));
  if (H > 0) azimuth = 2 * Math.PI - azimuth;

  return {
    altitude: altitude * 180 / Math.PI,
    azimuth: azimuth * 180 / Math.PI,
    declination: deltaInfo.chi_wei,
    solarTerm: deltaInfo.name
  };
}

function calculateShadow(gnomonLength, altitude) {
  if (altitude <= 0) return Infinity;
  return gnomonLength / Math.tan(altitude * Math.PI / 180);
}

function calculateDayLength(latitude, solarTermIndex) {
  var phi = latitude * Math.PI / 180;
  var deltaInfo = SOLAR_TERMS_DATA[solarTermIndex];
  var delta = deltaInfo.chi_wei * Math.PI / 180;

  var cosH0 = -Math.tan(phi) * Math.tan(delta);
  if (cosH0 > 1) return 0;
  if (cosH0 < -1) return 24;

  var H0 = Math.acos(cosH0);
  return 2 * H0 * 180 / Math.PI / 15;
}

function calculateEquationOfTime(solarTermIndex) {
  var lambda = SOLAR_TERMS_DATA[solarTermIndex].huang_jing * Math.PI / 180;
  return -14 * Math.sin(2 * lambda) - 9.5 * Math.cos(lambda) + 7.5 * Math.sin(lambda);
}

app.use(cors());
app.use(express.json({ limit: '1mb' }));
app.use(express.static(path.join(__dirname, 'public')));

app.use(function(req, res, next) {
  logger.info(req.method + ' ' + req.path, {
    ip: req.ip,
    query: req.query,
    body: NODE_ENV === 'development' ? req.body : undefined
  });
  next();
});

app.get('/api/health', function(req, res) {
  res.json(successResponse({
    status: 'ok',
    port: PORT,
    env: NODE_ENV,
    uptime: process.uptime().toFixed(2) + 's'
  }, '日晷模拟API服务运行正常'));
});

app.get('/api/config', function(req, res) {
  res.json(successResponse({
    presetCities: PRESET_CITIES,
    solarTerms: SOLAR_TERMS_DATA,
    defaultLatitude: 39.9,
    defaultLongitude: 116.4,
    gnomonLength: 100
  }, '配置信息获取成功'));
});

app.get('/api/ancient/solar-terms', async function(req, res) {
  try {
    var data = await getAncientSolarTerms();
    res.json(successResponse(data, '二十四节气数据获取成功'));
  } catch (error) {
    logger.error('获取节气数据失败', error);
    res.status(500).json(errorResponse('获取节气数据失败: ' + error.message, 500));
  }
});

app.get('/api/ancient/shichen', async function(req, res) {
  try {
    var data = await getAncientShichen();
    res.json(successResponse(data, '十二时辰数据获取成功'));
  } catch (error) {
    logger.error('获取时辰数据失败', error);
    res.status(500).json(errorResponse('获取时辰数据失败: ' + error.message, 500));
  }
});

app.get('/api/astronomy/sun-position', function(req, res) {
  try {
    var latitude = parseFloat(req.query.latitude);
    var hour = parseFloat(req.query.hour);
    var solarTermIndex = parseInt(req.query.solarTermIndex);

    if (!validateLatitude(latitude)) {
      return res.status(400).json(errorResponse('纬度格式错误或超出范围', 400));
    }
    if (!validateHour(hour)) {
      return res.status(400).json(errorResponse('时刻格式错误或超出范围', 400));
    }
    if (!validateSolarTermIndex(solarTermIndex)) {
      return res.status(400).json(errorResponse('节气索引错误', 400));
    }

    var position = calculateSunPosition(latitude, hour, solarTermIndex);
    var shadowLength = calculateShadow(100, position.altitude);

    res.json(successResponse({
      ...position,
      shadowLength: shadowLength,
      hour: hour,
      latitude: latitude
    }, '太阳位置计算成功'));
  } catch (error) {
    logger.error('计算太阳位置失败', error);
    res.status(500).json(errorResponse('计算失败: ' + error.message, 500));
  }
});

app.get('/api/analysis/precision', async function(req, res) {
  try {
    var latitude = parseFloat(req.query.latitude);
    var solarTermIndex = parseInt(req.query.solarTermIndex);
    var longitude = parseFloat(req.query.longitude) || 116.4;

    if (!validateLatitude(latitude)) {
      return res.status(400).json(errorResponse('纬度格式错误或超出范围', 400));
    }
    if (!validateSolarTermIndex(solarTermIndex)) {
      return res.status(400).json(errorResponse('节气索引错误', 400));
    }

    var noonPos = calculateSunPosition(latitude, 12, solarTermIndex);
    var summerPos = calculateSunPosition(latitude, 12, 6);
    var winterPos = calculateSunPosition(latitude, 12, 18);

    var noonShadow = calculateShadow(100, noonPos.altitude);
    var summerShadow = calculateShadow(100, summerPos.altitude);
    var winterShadow = calculateShadow(100, winterPos.altitude);

    var dayLength = calculateDayLength(latitude, solarTermIndex);
    var eot = calculateEquationOfTime(solarTermIndex);
    var longitudeCorrection = 4 * (longitude - 120);
    var totalTimeError = eot + longitudeCorrection;

    var latitudeComparison = [];
    for (var lat = 10; lat <= 50; lat += 10) {
      var pos = calculateSunPosition(lat, 12, solarTermIndex);
      latitudeComparison.push({
        latitude: lat,
        altitude: pos.altitude,
        shadow: calculateShadow(100, pos.altitude)
      });
    }

    var analysisData = {
      latitude: latitude,
      longitude: longitude,
      solarTermIndex: solarTermIndex,
      solarTerm: SOLAR_TERMS_DATA[solarTermIndex].name,
      noonAltitude: noonPos.altitude,
      noonShadowLength: noonShadow,
      dayLength: dayLength,
      equationOfTime: eot,
      longitudeCorrection: longitudeCorrection,
      totalTimeError: totalTimeError,
      summerShadow: summerShadow,
      winterShadow: winterShadow,
      shadowRatio: winterShadow / summerShadow,
      latitudeComparison: latitudeComparison
    };

    try {
      await savePrecisionAnalysis({
        latitude: latitude,
        solarTermIndex: solarTermIndex,
        solarTerm: SOLAR_TERMS_DATA[solarTermIndex].name,
        noonAltitude: noonPos.altitude,
        noonShadow: noonShadow,
        dayLength: dayLength,
        equationOfTime: eot,
        timeError: totalTimeError,
        summerShadow: summerShadow,
        winterShadow: winterShadow,
        shadowRatio: winterShadow / summerShadow
      });
    } catch (saveErr) {
      logger.warn('保存精度分析记录失败', saveErr);
    }

    res.json(successResponse(analysisData, '精度分析完成'));
  } catch (error) {
    logger.error('精度分析失败', error);
    res.status(500).json(errorResponse('分析失败: ' + error.message, 500));
  }
});

app.get('/api/analysis/history', async function(req, res) {
  try {
    var limit = parseInt(req.query.limit) || 10;
    var data = await getPrecisionAnalysis(limit);
    res.json(successResponse(data, '历史分析记录获取成功'));
  } catch (error) {
    logger.error('获取历史分析记录失败', error);
    res.status(500).json(errorResponse('获取失败: ' + error.message, 500));
  }
});

app.get('/api/analysis/compare-terms', function(req, res) {
  try {
    var latitude = parseFloat(req.query.latitude) || 39.9;
    if (!validateLatitude(latitude)) {
      return res.status(400).json(errorResponse('纬度格式错误或超出范围', 400));
    }

    var termComparison = [];
    for (var i = 0; i < 24; i++) {
      var pos = calculateSunPosition(latitude, 12, i);
      termComparison.push({
        index: i,
        name: SOLAR_TERMS_DATA[i].name,
        huangJing: SOLAR_TERMS_DATA[i].huang_jing,
        declination: SOLAR_TERMS_DATA[i].chi_wei,
        altitude: pos.altitude,
        shadow: calculateShadow(100, pos.altitude),
        dayLength: calculateDayLength(latitude, i),
        equationOfTime: calculateEquationOfTime(i)
      });
    }

    res.json(successResponse({
      latitude: latitude,
      terms: termComparison
    }, '节气对比分析完成'));
  } catch (error) {
    logger.error('节气对比分析失败', error);
    res.status(500).json(errorResponse('分析失败: ' + error.message, 500));
  }
});

app.post('/api/geographic', async function(req, res) {
  try {
    var _a = req.body, name = _a.name, latitude = _a.latitude, longitude = _a.longitude;

    if (!name || !name.trim()) {
      return res.status(400).json(errorResponse('名称不能为空', 400));
    }
    if (!validateLatitude(latitude)) {
      return res.status(400).json(errorResponse('纬度格式错误或超出范围', 400));
    }
    if (!validateLongitude(longitude)) {
      return res.status(400).json(errorResponse('经度格式错误或超出范围', 400));
    }

    var result = await saveGeographicParam(name.trim(), latitude, longitude);
    logger.info('地理参数保存成功', result);
    res.json(successResponse(result, '地理参数保存成功'));
  } catch (error) {
    logger.error('保存地理参数失败', error);
    res.status(500).json(errorResponse('保存失败: ' + error.message, 500));
  }
});

app.get('/api/geographic', async function(req, res) {
  try {
    var data = await getGeographicParams();
    res.json(successResponse(data, '地理参数获取成功'));
  } catch (error) {
    logger.error('获取地理参数失败', error);
    res.status(500).json(errorResponse('获取失败: ' + error.message, 500));
  }
});

app.post('/api/snapshot', async function(req, res) {
  try {
    var validationErrors = validateSnapshot(req.body);
    if (validationErrors.length > 0) {
      return res.status(400).json(errorResponse('数据验证失败: ' + validationErrors.join('; '), 400));
    }

    var result = await saveShadowSnapshot(req.body);
    logger.info('快照保存成功', { id: result.id, name: result.name });
    res.json(successResponse(result, '快照保存成功'));
  } catch (error) {
    logger.error('保存快照失败', error);
    res.status(500).json(errorResponse('保存失败: ' + error.message, 500));
  }
});

app.get('/api/snapshot', async function(req, res) {
  try {
    var limit = parseInt(req.query.limit) || 20;
    if (limit < 1 || limit > 100) limit = 20;

    var data = await getShadowSnapshots(limit);
    res.json(successResponse(data, '快照获取成功'));
  } catch (error) {
    logger.error('获取快照失败', error);
    res.status(500).json(errorResponse('获取失败: ' + error.message, 500));
  }
});

app.delete('/api/snapshot/:id', async function(req, res) {
  try {
    var id = parseInt(req.params.id);
    if (isNaN(id) || id <= 0) {
      return res.status(400).json(errorResponse('无效的快照ID', 400));
    }

    var result = await deleteShadowSnapshot(id);
    logger.info('快照删除成功', { id: id });
    res.json(successResponse(result, '快照删除成功'));
  } catch (error) {
    logger.error('删除快照失败', error);
    res.status(500).json(errorResponse('删除失败: ' + error.message, 500));
  }
});

app.use(function(err, req, res, next) {
  logger.error('全局异常捕获', err);
  res.status(500).json(errorResponse('服务器内部错误: ' + err.message, 500));
});

app.use(function(req, res) {
  logger.warn('404访问', { path: req.path, method: req.method });
  res.status(404).json(errorResponse('接口不存在: ' + req.path, 404));
});

async function startServer() {
  try {
    await initDatabase();
    logger.info('数据库初始化成功');
    logger.info('古代天文数据表已加载: ' + SOLAR_TERMS_DATA.length + ' 节气, 12 时辰');

    app.listen(PORT, function() {
      logger.info('服务器启动成功', {
        port: PORT,
        env: NODE_ENV,
        url: 'http://localhost:' + PORT
      });
      console.log('');
      console.log('┌──────────────────────────────────────────────────┐');
      console.log('│      古代天文历法日晷模拟 - 全栈应用              │');
      console.log('├──────────────────────────────────────────────────┤');
      console.log('│  访问地址:  http://localhost:' + PORT + '             │');
      console.log('│  API文档:   GET  /api/health                      │');
      console.log('│            GET  /api/config                      │');
      console.log('│            GET  /api/analysis/precision          │');
      console.log('│            GET  /api/ancient/solar-terms         │');
      console.log('│            POST /api/snapshot                    │');
      console.log('└──────────────────────────────────────────────────┘');
      console.log('');
    });
  } catch (error) {
    logger.error('服务器启动失败', error);
    process.exit(1);
  }
}

startServer();
