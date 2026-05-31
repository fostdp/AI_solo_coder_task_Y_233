var HunTianModel = (function() {

    var HUANGCHI_JIAOJIAO = 23.44;

    var JIEQI_TABLE = [
        { idx: 0,  name: '春分', huangJing: 0,   qiHou: '仲春' },
        { idx: 1,  name: '清明', huangJing: 15,  qiHou: '季春' },
        { idx: 2,  name: '谷雨', huangJing: 30,  qiHou: '季春' },
        { idx: 3,  name: '立夏', huangJing: 45,  qiHou: '孟夏' },
        { idx: 4,  name: '小满', huangJing: 60,  qiHou: '孟夏' },
        { idx: 5,  name: '芒种', huangJing: 75,  qiHou: '仲夏' },
        { idx: 6,  name: '夏至', huangJing: 90,  qiHou: '仲夏' },
        { idx: 7,  name: '小暑', huangJing: 105, qiHou: '季夏' },
        { idx: 8,  name: '大暑', huangJing: 120, qiHou: '季夏' },
        { idx: 9,  name: '立秋', huangJing: 135, qiHou: '孟秋' },
        { idx: 10, name: '处暑', huangJing: 150, qiHou: '孟秋' },
        { idx: 11, name: '白露', huangJing: 165, qiHou: '仲秋' },
        { idx: 12, name: '秋分', huangJing: 180, qiHou: '仲秋' },
        { idx: 13, name: '寒露', huangJing: 195, qiHou: '季秋' },
        { idx: 14, name: '霜降', huangJing: 210, qiHou: '季秋' },
        { idx: 15, name: '立冬', huangJing: 225, qiHou: '孟冬' },
        { idx: 16, name: '小雪', huangJing: 240, qiHou: '孟冬' },
        { idx: 17, name: '大雪', huangJing: 255, qiHou: '仲冬' },
        { idx: 18, name: '冬至', huangJing: 270, qiHou: '仲冬' },
        { idx: 19, name: '小寒', huangJing: 285, qiHou: '季冬' },
        { idx: 20, name: '大寒', huangJing: 300, qiHou: '季冬' },
        { idx: 21, name: '立春', huangJing: 315, qiHou: '孟春' },
        { idx: 22, name: '雨水', huangJing: 330, qiHou: '孟春' },
        { idx: 23, name: '惊蛰', huangJing: 345, qiHou: '仲春' }
    ];

    var SHICHEN_TABLE = [
        { name: '子', alias: '夜半', start: 23, end: 1  },
        { name: '丑', alias: '鸡鸣', start: 1,  end: 3  },
        { name: '寅', alias: '平旦', start: 3,  end: 5  },
        { name: '卯', alias: '日出', start: 5,  end: 7  },
        { name: '辰', alias: '食时', start: 7,  end: 9  },
        { name: '巳', alias: '隅中', start: 9,  end: 11 },
        { name: '午', alias: '日中', start: 11, end: 13 },
        { name: '未', alias: '日昳', start: 13, end: 15 },
        { name: '申', alias: '晡时', start: 15, end: 17 },
        { name: '酉', alias: '日入', start: 17, end: 19 },
        { name: '戌', alias: '黄昏', start: 19, end: 21 },
        { name: '亥', alias: '人定', start: 21, end: 23 }
    ];

    function degToRad(d) { return d * Math.PI / 180; }
    function radToDeg(r) { return r * 180 / Math.PI; }

    function jieQiChiWei(idx) {
        var lambdaRad = degToRad(JIEQI_TABLE[idx].huangJing);
        var epsilonRad = degToRad(HUANGCHI_JIAOJIAO);
        return radToDeg(Math.asin(Math.sin(epsilonRad) * Math.sin(lambdaRad)));
    }

    function jieQiInfo(idx) {
        return JIEQI_TABLE[idx] || null;
    }

    function shiChenInfo(hour) {
        var h = ((hour % 24) + 24) % 24;
        for (var i = 0; i < SHICHEN_TABLE.length; i++) {
            var sc = SHICHEN_TABLE[i];
            if (sc.start > sc.end) {
                if (h >= sc.start || h < sc.end) return sc;
            } else {
                if (h >= sc.start && h < sc.end) return sc;
            }
        }
        return SHICHEN_TABLE[0];
    }

    function suYangXiangWei(jieQiIdx, longitude) {
        if (typeof longitude === 'undefined') longitude = 116.4;
        var solarNoon = 12 + (120 - longitude) / 15;
        return solarNoon;
    }

    function suYangShiJiao(hour, longitude) {
        if (typeof longitude === 'undefined') longitude = 116.4;
        var solarNoon = suYangXiangWei(0, longitude);
        return (hour - solarNoon) * 15;
    }

    function taiYangWeiZhi(latitude, hour, jieQiIdx, longitude) {
        if (typeof longitude === 'undefined') longitude = 116.4;
        var phi = degToRad(latitude);
        var delta = degToRad(jieQiChiWei(jieQiIdx));
        var H = degToRad(suYangShiJiao(hour, longitude));

        var sinH = Math.sin(phi) * Math.sin(delta) +
                   Math.cos(phi) * Math.cos(delta) * Math.cos(H);
        var altitude = Math.asin(Math.max(-1, Math.min(1, sinH)));

        var cosA = (Math.sin(delta) - Math.sin(phi) * sinH) /
                   (Math.cos(phi) * Math.cos(altitude));
        var azimuth = Math.acos(Math.max(-1, Math.min(1, cosA)));
        if (H > 0) azimuth = 2 * Math.PI - azimuth;

        return {
            taiYangGaoDu: radToDeg(altitude),
            taiYangFangWei: radToDeg(azimuth),
            shiJiao: radToDeg(H),
            chiWei: jieQiChiWei(jieQiIdx),
            huangJing: JIEQI_TABLE[jieQiIdx].huangJing
        };
    }

    function guiYing(guiBiaoLength, taiYangGaoDu, taiYangFangWei) {
        if (taiYangGaoDu <= 0) {
            return { x: 0, y: 0, length: Infinity, visible: false };
        }
        var altRad = degToRad(taiYangGaoDu);
        var azRad  = degToRad(taiYangFangWei);
        var r = guiBiaoLength / Math.tan(altRad);
        return {
            x: r * Math.sin(azRad),
            y: -r * Math.cos(azRad),
            length: r,
            visible: true
        };
    }

    function chiDaoTouYing(latitude, guiBiaoLength, taiYangGaoDu, taiYangFangWei, shiJiao) {
        var ying = guiYing(guiBiaoLength, taiYangGaoDu, taiYangFangWei);
        if (!ying.visible) return ying;

        var HARad = degToRad(shiJiao);
        var latRad = degToRad(latitude);
        var r = ying.length;

        return {
            x: r * Math.sin(HARad),
            y: -r * Math.cos(HARad) * Math.cos(latRad),
            length: r,
            visible: true,
            shiJiao: shiJiao
        };
    }

    function hengBiaoTouYing(latitude, dialX, dialY) {
        var latRad = degToRad(latitude);
        return {
            x: dialX,
            y: dialY * Math.cos(latRad)
        };
    }

    function riGuiKeDu(latitude, hour, guiBiaoLength, banJing) {
        var shiJiaoDeg = (hour - 12) * 15;
        var HARad = degToRad(shiJiaoDeg);

        var dialX = banJing * Math.sin(HARad);
        var dialY = -banJing * Math.cos(HARad);

        var projected = hengBiaoTouYing(latitude, dialX, dialY);

        return {
            x: projected.x,
            y: projected.y,
            shiJiao: shiJiaoDeg
        };
    }

    function riYingGuiJi(latitude, jieQiIdx, guiBiaoLength, longitude) {
        if (typeof longitude === 'undefined') longitude = 116.4;
        var points = [];
        for (var hour = 5; hour <= 19; hour += 0.2) {
            var weiZhi = taiYangWeiZhi(latitude, hour, jieQiIdx, longitude);
            var ying = chiDaoTouYing(
                latitude, guiBiaoLength,
                weiZhi.taiYangGaoDu, weiZhi.taiYangFangWei, weiZhi.shiJiao
            );
            if (ying.visible && weiZhi.taiYangGaoDu > 0) {
                var proj = hengBiaoTouYing(latitude, ying.x, ying.y);
                points.push({
                    hour: hour,
                    x: proj.x,
                    y: proj.y,
                    taiYangGaoDu: weiZhi.taiYangGaoDu,
                    taiYangFangWei: weiZhi.taiYangFangWei,
                    shiJiao: weiZhi.shiJiao
                });
            }
        }
        return points;
    }

    function suiCha(jieQiIdx) {
        var lambda = JIEQI_TABLE[jieQiIdx].huangJing;
        var lambdaRad = degToRad(lambda);
        return -14 * Math.sin(2 * lambdaRad) - 9.5 * Math.cos(lambdaRad)
               + 7.5 * Math.sin(lambdaRad);
    }

    function zhenTaiYangShi(pingTaiYangShi, jieQiIdx, longitude) {
        if (typeof longitude === 'undefined') longitude = 116.4;
        var E = suiCha(jieQiIdx);
        var LSTM = 120;
        var TC = 4 * (longitude - LSTM) + E;
        return pingTaiYangShi + TC / 60;
    }

    function shiKeWuCha(pingTaiYangShi, jieQiIdx, longitude) {
        var zhen = zhenTaiYangShi(pingTaiYangShi, jieQiIdx, longitude);
        return {
            pingTaiYangShi: pingTaiYangShi,
            zhenTaiYangShi: zhen,
            suiCha: suiCha(jieQiIdx),
            wuCha: (zhen - pingTaiYangShi) * 60
        };
    }

    function formatTime(hour) {
        var h = Math.floor(hour);
        var m = Math.floor((hour - h) * 60);
        return h.toString().padStart(2, '0') + ':' + m.toString().padStart(2, '0');
    }

    function formatShiChen(hour) {
        var sc = shiChenInfo(hour);
        return sc.name + '时(' + sc.alias + ')';
    }

    function computeSnapshotData(latitude, hour, jieQiIdx, guiBiaoLength, longitude) {
        if (typeof longitude === 'undefined') longitude = 116.4;
        var weiZhi = taiYangWeiZhi(latitude, hour, jieQiIdx, longitude);
        var ying = chiDaoTouYing(
            latitude, guiBiaoLength,
            weiZhi.taiYangGaoDu, weiZhi.taiYangFangWei, weiZhi.shiJiao
        );
        var proj = hengBiaoTouYing(latitude, ying.x, ying.y);
        var wuCha = shiKeWuCha(hour, jieQiIdx, longitude);
        var jqInfo = jieQiInfo(jieQiIdx);
        var scInfo = shiChenInfo(hour);

        return {
            hunTian: {
                taiYangGaoDu: weiZhi.taiYangGaoDu,
                taiYangFangWei: weiZhi.taiYangFangWei,
                shiJiao: weiZhi.shiJiao,
                chiWei: weiZhi.chiWei,
                huangJing: weiZhi.huangJing,
                huangChiJiaoJiaJiao: HUANGCHI_JIAOJIAO
            },
            guiYing: {
                guiBiaoLength: guiBiaoLength,
                x: ying.x,
                y: ying.y,
                length: ying.length,
                visible: ying.visible,
                shiJiao: ying.shiJiao
            },
            touYing: {
                x: proj.x,
                y: proj.y,
                weiDu: latitude,
                moXing: 'chiDaoRiGui'
            },
            shiKe: {
                pingTaiYangShi: wuCha.pingTaiYangShi,
                zhenTaiYangShi: wuCha.zhenTaiYangShi,
                suiCha: wuCha.suiCha,
                wuCha: wuCha.wuCha,
                shiChen: scInfo.name,
                shiChenBieMing: scInfo.alias
            },
            jieQi: {
                name: jqInfo.name,
                huangJing: jqInfo.huangJing,
                qiHou: jqInfo.qiHou,
                chiWei: weiZhi.chiWei
            },
            diLi: {
                weiDu: latitude,
                jingDu: longitude
            },
            timestamp: new Date().toISOString(),
            suanFa: {
                gaoDu: 'sin(h)=sin(φ)sin(δ)+cos(φ)cos(δ)cos(H)',
                fangWei: 'cos(A)=(sinδ-sinφsinh)/(cosφcosh)',
                chiWei: 'δ=arcsin[sin(ε)sin(λ)]',
                touYing: 'X=Rsin(H), Y=-Rcos(H)cos(φ)',
                suiCha: 'E=-14sin(2λ)-9.5cos(λ)+7.5sin(λ)'
            }
        };
    }

    return {
        HUANGCHI_JIAOJIAO: HUANGCHI_JIAOJIAO,
        JIEQI_TABLE: JIEQI_TABLE,
        SHICHEN_TABLE: SHICHEN_TABLE,
        degToRad: degToRad,
        radToDeg: radToDeg,
        jieQiChiWei: jieQiChiWei,
        jieQiInfo: jieQiInfo,
        shiChenInfo: shiChenInfo,
        suYangXiangWei: suYangXiangWei,
        suYangShiJiao: suYangShiJiao,
        taiYangWeiZhi: taiYangWeiZhi,
        guiYing: guiYing,
        chiDaoTouYing: chiDaoTouYing,
        hengBiaoTouYing: hengBiaoTouYing,
        riGuiKeDu: riGuiKeDu,
        riYingGuiJi: riYingGuiJi,
        suiCha: suiCha,
        zhenTaiYangShi: zhenTaiYangShi,
        shiKeWuCha: shiKeWuCha,
        formatTime: formatTime,
        formatShiChen: formatShiChen,
        computeSnapshotData: computeSnapshotData
    };
})();

var Astronomy = {
    solarTerms: (function() {
        var arr = [];
        for (var i = 0; i < 24; i++) arr.push(HunTianModel.JIEQI_TABLE[i].name);
        return arr;
    })(),

    degToRad: function(deg) { return HunTianModel.degToRad(deg); },
    radToDeg: function(rad) { return HunTianModel.radToDeg(rad); },

    getSolarTermDeclination: function(idx) { return HunTianModel.jieQiChiWei(idx); },
    getSolarTermLongitude: function(idx) { return HunTianModel.JIEQI_TABLE[idx].huangJing; },
    getSolarTermName: function(idx) { return HunTianModel.JIEQI_TABLE[idx].name; },

    calculateHourAngle: function(hour, longitude) { return HunTianModel.suYangShiJiao(hour, longitude); },

    calculateSunPosition: function(latitude, hour, solarTermIndex, longitude) {
        var wz = HunTianModel.taiYangWeiZhi(latitude, hour, solarTermIndex, longitude);
        return {
            altitude: wz.taiYangGaoDu,
            azimuth: wz.taiYangFangWei,
            hourAngle: wz.shiJiao,
            declination: wz.chiWei,
            solarLongitude: wz.huangJing
        };
    },

    calculateShadow: function(gnomonLength, altitude, azimuth) {
        return HunTianModel.guiYing(gnomonLength, altitude, azimuth);
    },

    calculateShadowOnDial: function(latitude, gnomonLength, altitude, azimuth, hourAngle) {
        return HunTianModel.chiDaoTouYing(latitude, gnomonLength, altitude, azimuth, hourAngle);
    },

    projectDialToCanvas: function(latitude, dialX, dialY, gnomonLength) {
        return HunTianModel.hengBiaoTouYing(latitude, dialX, dialY);
    },

    generateDayPath: function(latitude, solarTermIndex, gnomonLength, longitude) {
        return HunTianModel.riYingGuiJi(latitude, solarTermIndex, gnomonLength, longitude);
    },

    calculateSundialHourMark: function(latitude, hour, gnomonLength, maxRadius) {
        return HunTianModel.riGuiKeDu(latitude, hour, gnomonLength, maxRadius);
    },

    formatTime: function(hour) { return HunTianModel.formatTime(hour); },
    formatHourChinese: function(hour) { return HunTianModel.shiChenInfo(hour).name; },

    calculateEquationOfTime: function(solarTermIndex) { return HunTianModel.suiCha(solarTermIndex); },
    calculateApparentSolarTime: function(meanSolarTime, solarTermIndex, longitude) {
        return HunTianModel.zhenTaiYangShi(meanSolarTime, solarTermIndex, longitude);
    },

    computeSnapshotData: function(latitude, hour, jieQiIdx, guiBiaoLength, longitude) {
        return HunTianModel.computeSnapshotData(latitude, hour, jieQiIdx, guiBiaoLength, longitude);
    }
};