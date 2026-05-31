const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const dbPath = path.join(__dirname, 'sundial.db');
const db = new sqlite3.Database(dbPath);

const SOLAR_TERMS_DATA = [
    { idx: 0,  name: '春分', huang_jing: 0,   chi_wei: 0,       qi_hou: '仲春', yang_chang: 12.1 },
    { idx: 1,  name: '清明', huang_jing: 15,  chi_wei: 5.91,     qi_hou: '季春', yang_chang: 12.4 },
    { idx: 2,  name: '谷雨', huang_jing: 30,  chi_wei: 11.47,    qi_hou: '季春', yang_chang: 12.9 },
    { idx: 3,  name: '立夏', huang_jing: 45,  chi_wei: 16.37,    qi_hou: '孟夏', yang_chang: 13.4 },
    { idx: 4,  name: '小满', huang_jing: 60,  chi_wei: 20.15,    qi_hou: '孟夏', yang_chang: 13.9 },
    { idx: 5,  name: '芒种', huang_jing: 75,  chi_wei: 22.58,    qi_hou: '仲夏', yang_chang: 14.4 },
    { idx: 6,  name: '夏至', huang_jing: 90,  chi_wei: 23.44,    qi_hou: '仲夏', yang_chang: 14.6 },
    { idx: 7,  name: '小暑', huang_jing: 105, chi_wei: 22.58,    qi_hou: '季夏', yang_chang: 14.4 },
    { idx: 8,  name: '大暑', huang_jing: 120, chi_wei: 20.15,    qi_hou: '季夏', yang_chang: 13.9 },
    { idx: 9,  name: '立秋', huang_jing: 135, chi_wei: 16.37,    qi_hou: '孟秋', yang_chang: 13.4 },
    { idx: 10, name: '处暑', huang_jing: 150, chi_wei: 11.47,    qi_hou: '孟秋', yang_chang: 12.9 },
    { idx: 11, name: '白露', huang_jing: 165, chi_wei: 5.91,     qi_hou: '仲秋', yang_chang: 12.4 },
    { idx: 12, name: '秋分', huang_jing: 180, chi_wei: 0,         qi_hou: '仲秋', yang_chang: 12.1 },
    { idx: 13, name: '寒露', huang_jing: 195, chi_wei: -5.91,    qi_hou: '季秋', yang_chang: 11.7 },
    { idx: 14, name: '霜降', huang_jing: 210, chi_wei: -11.47,   qi_hou: '季秋', yang_chang: 11.3 },
    { idx: 15, name: '立冬', huang_jing: 225, chi_wei: -16.37,   qi_hou: '孟冬', yang_chang: 10.8 },
    { idx: 16, name: '小雪', huang_jing: 240, chi_wei: -20.15,   qi_hou: '孟冬', yang_chang: 10.3 },
    { idx: 17, name: '大雪', huang_jing: 255, chi_wei: -22.58,   qi_hou: '仲冬', yang_chang: 9.8 },
    { idx: 18, name: '冬至', huang_jing: 270, chi_wei: -23.44,   qi_hou: '仲冬', yang_chang: 9.6 },
    { idx: 19, name: '小寒', huang_jing: 285, chi_wei: -22.58,   qi_hou: '季冬', yang_chang: 9.8 },
    { idx: 20, name: '大寒', huang_jing: 300, chi_wei: -20.15,   qi_hou: '季冬', yang_chang: 10.3 },
    { idx: 21, name: '立春', huang_jing: 315, chi_wei: -16.37,   qi_hou: '孟春', yang_chang: 10.8 },
    { idx: 22, name: '雨水', huang_jing: 330, chi_wei: -11.47,   qi_hou: '孟春', yang_chang: 11.3 },
    { idx: 23, name: '惊蛰', huang_jing: 345, chi_wei: -5.91,    qi_hou: '仲春', yang_chang: 11.7 }
];

const SHICHEN_DATA = [
    { idx: 0, name: '子', alias: '夜半', start_hour: 23, end_hour: 1,  wu_xing: '水' },
    { idx: 1, name: '丑', alias: '鸡鸣', start_hour: 1,  end_hour: 3,  wu_xing: '土' },
    { idx: 2, name: '寅', alias: '平旦', start_hour: 3,  end_hour: 5,  wu_xing: '木' },
    { idx: 3, name: '卯', alias: '日出', start_hour: 5,  end_hour: 7,  wu_xing: '木' },
    { idx: 4, name: '辰', alias: '食时', start_hour: 7,  end_hour: 9,  wu_xing: '土' },
    { idx: 5, name: '巳', alias: '隅中', start_hour: 9,  end_hour: 11, wu_xing: '火' },
    { idx: 6, name: '午', alias: '日中', start_hour: 11, end_hour: 13, wu_xing: '火' },
    { idx: 7, name: '未', alias: '日昳', start_hour: 13, end_hour: 15, wu_xing: '土' },
    { idx: 8, name: '申', alias: '晡时', start_hour: 15, end_hour: 17, wu_xing: '金' },
    { idx: 9, name: '酉', alias: '日入', start_hour: 17, end_hour: 19, wu_xing: '金' },
    { idx: 10, name: '戌', alias: '黄昏', start_hour: 19, end_hour: 21, wu_xing: '土' },
    { idx: 11, name: '亥', alias: '人定', start_hour: 21, end_hour: 23, wu_xing: '水' }
];

function initDatabase() {
  return new Promise((resolve, reject) => {
    db.serialize(() => {
      db.run(`
        CREATE TABLE IF NOT EXISTS geographic_params (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          name TEXT NOT NULL,
          latitude REAL NOT NULL,
          longitude REAL NOT NULL,
          created_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )
      `);

      db.run(`
        CREATE TABLE IF NOT EXISTS shadow_snapshots (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          name TEXT,
          latitude REAL NOT NULL,
          longitude REAL,
          solar_term TEXT NOT NULL,
          hour REAL NOT NULL,
          shadow_x REAL NOT NULL,
          shadow_y REAL NOT NULL,
          azimuth REAL NOT NULL,
          altitude REAL NOT NULL,
          projection_x REAL,
          projection_y REAL,
          hour_angle REAL,
          declination REAL,
          solar_longitude REAL,
          equation_of_time REAL,
          time_error REAL,
          shichen TEXT,
          snapshot_data TEXT,
          created_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )
      `);

      db.run(`
        CREATE TABLE IF NOT EXISTS ancient_solar_terms (
          id INTEGER PRIMARY KEY,
          name TEXT NOT NULL,
          huang_jing REAL NOT NULL,
          chi_wei REAL NOT NULL,
          qi_hou TEXT,
          yang_chang REAL,
          created_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )
      `);

      db.run(`
        CREATE TABLE IF NOT EXISTS ancient_shichen (
          id INTEGER PRIMARY KEY,
          name TEXT NOT NULL,
          alias TEXT,
          start_hour INTEGER,
          end_hour INTEGER,
          wu_xing TEXT,
          created_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )
      `);

      db.run(`
        CREATE TABLE IF NOT EXISTS precision_analysis (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          latitude REAL NOT NULL,
          solar_term_index INTEGER NOT NULL,
          solar_term TEXT NOT NULL,
          noon_altitude REAL,
          noon_shadow REAL,
          day_length REAL,
          equation_of_time REAL,
          time_error REAL,
          summer_shadow REAL,
          winter_shadow REAL,
          shadow_ratio REAL,
          created_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )
      `);

      var migrateColumns = [
        'ALTER TABLE shadow_snapshots ADD COLUMN longitude REAL',
        'ALTER TABLE shadow_snapshots ADD COLUMN projection_x REAL',
        'ALTER TABLE shadow_snapshots ADD COLUMN projection_y REAL',
        'ALTER TABLE shadow_snapshots ADD COLUMN hour_angle REAL',
        'ALTER TABLE shadow_snapshots ADD COLUMN declination REAL',
        'ALTER TABLE shadow_snapshots ADD COLUMN solar_longitude REAL',
        'ALTER TABLE shadow_snapshots ADD COLUMN equation_of_time REAL',
        'ALTER TABLE shadow_snapshots ADD COLUMN time_error REAL',
        'ALTER TABLE shadow_snapshots ADD COLUMN shichen TEXT'
      ];
      migrateColumns.forEach(function(sql) {
        db.run(sql, function() {});
      });

      db.get('SELECT COUNT(*) as count FROM ancient_solar_terms', function(err, row) {
        if (row.count === 0) {
          var stmt = db.prepare('INSERT INTO ancient_solar_terms (id, name, huang_jing, chi_wei, qi_hou, yang_chang) VALUES (?, ?, ?, ?, ?, ?)');
          SOLAR_TERMS_DATA.forEach(function(term) {
            stmt.run(term.idx, term.name, term.huang_jing, term.chi_wei, term.qi_hou, term.yang_chang);
          });
          stmt.finalize();
        }
      });

      db.get('SELECT COUNT(*) as count FROM ancient_shichen', function(err, row) {
        if (row.count === 0) {
          var stmt = db.prepare('INSERT INTO ancient_shichen (id, name, alias, start_hour, end_hour, wu_xing) VALUES (?, ?, ?, ?, ?, ?)');
          SHICHEN_DATA.forEach(function(sc) {
            stmt.run(sc.idx, sc.name, sc.alias, sc.start_hour, sc.end_hour, sc.wu_xing);
          });
          stmt.finalize();
        }
      });

      resolve();
    });
  });
}

function saveGeographicParam(name, latitude, longitude) {
  return new Promise((resolve, reject) => {
    db.run(
      'INSERT INTO geographic_params (name, latitude, longitude) VALUES (?, ?, ?)',
      [name, latitude, longitude],
      function(err) {
        if (err) reject(err);
        else resolve({ id: this.lastID, name, latitude, longitude });
      }
    );
  });
}

function getGeographicParams() {
  return new Promise((resolve, reject) => {
    db.all(
      'SELECT * FROM geographic_params ORDER BY created_at DESC',
      [],
      (err, rows) => {
        if (err) reject(err);
        else resolve(rows);
      }
    );
  });
}

function getAncientSolarTerms() {
  return new Promise((resolve, reject) => {
    db.all(
      'SELECT * FROM ancient_solar_terms ORDER BY id',
      [],
      (err, rows) => {
        if (err) reject(err);
        else resolve(rows);
      }
    );
  });
}

function getAncientShichen() {
  return new Promise((resolve, reject) => {
    db.all(
      'SELECT * FROM ancient_shichen ORDER BY id',
      [],
      (err, rows) => {
        if (err) reject(err);
        else resolve(rows);
      }
    );
  });
}

function saveShadowSnapshot(data) {
  var sd = data.snapshotData || {};
  var hunTian = sd.hunTian || {};
  var guiYing = sd.guiYing || {};
  var touYing = sd.touYing || {};
  var shiKe = sd.shiKe || {};
  var jieQi = sd.jieQi || {};

  return new Promise((resolve, reject) => {
    db.run(
      `INSERT INTO shadow_snapshots 
       (name, latitude, longitude, solar_term, hour, shadow_x, shadow_y, azimuth, altitude,
        projection_x, projection_y, hour_angle, declination, solar_longitude,
        equation_of_time, time_error, shichen, snapshot_data) 
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        data.name || '未命名',
        data.latitude,
        data.longitude || 116.4,
        data.solarTerm,
        data.hour,
        data.shadowX,
        data.shadowY,
        data.azimuth,
        data.altitude,
        touYing.x || null,
        touYing.y || null,
        hunTian.shiJiao || null,
        hunTian.chiWei || null,
        hunTian.huangJing || null,
        shiKe.suiCha || null,
        shiKe.wuCha || null,
        shiKe.shiChen || null,
        JSON.stringify(sd)
      ],
      function(err) {
        if (err) reject(err);
        else resolve({ id: this.lastID, ...data });
      }
    );
  });
}

function getShadowSnapshots(limit) {
  if (typeof limit === 'undefined') limit = 20;
  return new Promise((resolve, reject) => {
    db.all(
      `SELECT id, name, latitude, longitude, solar_term, hour, shadow_x, shadow_y,
              azimuth, altitude, projection_x, projection_y, hour_angle,
              declination, solar_longitude, equation_of_time, time_error,
              shichen, created_at
       FROM shadow_snapshots ORDER BY created_at DESC LIMIT ?`,
      [limit],
      (err, rows) => {
        if (err) reject(err);
        else resolve(rows);
      }
    );
  });
}

function deleteShadowSnapshot(id) {
  return new Promise((resolve, reject) => {
    db.run('DELETE FROM shadow_snapshots WHERE id = ?', [id], (err) => {
      if (err) reject(err);
      else resolve({ success: true });
    });
  });
}

function savePrecisionAnalysis(data) {
  return new Promise((resolve, reject) => {
    db.run(
      `INSERT INTO precision_analysis 
       (latitude, solar_term_index, solar_term, noon_altitude, noon_shadow, 
        day_length, equation_of_time, time_error, summer_shadow, winter_shadow, shadow_ratio) 
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        data.latitude,
        data.solarTermIndex,
        data.solarTerm,
        data.noonAltitude,
        data.noonShadow,
        data.dayLength,
        data.equationOfTime,
        data.timeError,
        data.summerShadow,
        data.winterShadow,
        data.shadowRatio
      ],
      function(err) {
        if (err) reject(err);
        else resolve({ id: this.lastID, ...data });
      }
    );
  });
}

function getPrecisionAnalysis(limit) {
  if (typeof limit === 'undefined') limit = 10;
  return new Promise((resolve, reject) => {
    db.all(
      'SELECT * FROM precision_analysis ORDER BY created_at DESC LIMIT ?',
      [limit],
      (err, rows) => {
        if (err) reject(err);
        else resolve(rows);
      }
    );
  });
}

module.exports = {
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
  SOLAR_TERMS_DATA,
  SHICHEN_DATA
};
