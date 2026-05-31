const fs = require('fs');
const path = require('path');

const astronomyCode = fs.readFileSync(path.join(__dirname, 'public', 'astronomy.js'), 'utf8');
eval(astronomyCode);

class TestRunner {
    constructor() {
        this.testResults = [];
        this.passed = 0;
        this.failed = 0;
    }

    assert(condition, message, expected, actual) {
        if (condition) {
            this.passed++;
            this.testResults.push({
                status: 'PASS',
                message: message,
                expected: expected,
                actual: actual
            });
            return true;
        } else {
            this.failed++;
            this.testResults.push({
                status: 'FAIL',
                message: message,
                expected: expected,
                actual: actual
            });
            return false;
        }
    }

    assertNotEqual(a, b, message, tolerance) {
        if (typeof tolerance === 'undefined') tolerance = 0;
        if (tolerance > 0) {
            const condition = Math.abs(a - b) > tolerance;
            return this.assert(condition, message, '≠ ' + b.toFixed(4), a.toFixed(4));
        } else {
            return this.assert(a !== b, message, '≠ ' + b, a);
        }
    }

    assertWithinRange(value, min, max, message) {
        const condition = value >= min && value <= max;
        return this.assert(
            condition,
            message,
            '[' + min.toFixed(4) + ', ' + max.toFixed(4) + ']',
            value.toFixed(4)
        );
    }

    assertGreaterThan(a, b, message) {
        return this.assert(a > b, message, '> ' + b.toFixed(4), a.toFixed(4));
    }

    assertDefined(value, message) {
        return this.assert(value !== undefined && value !== null, message, 'defined', typeof value);
    }

    printResults() {
        console.log('\n' + '='.repeat(80));
        console.log('测试报告 - 古代天文框架验证');
        console.log('='.repeat(80));
        console.log('总计: ' + this.testResults.length + ' | 通过: ' + this.passed + ' | 失败: ' + this.failed);
        console.log('='.repeat(80));

        console.log('\n详细结果:\n');
        
        let testNum = 1;
        for (let i = 0; i < this.testResults.length; i++) {
            const result = this.testResults[i];
            const statusIcon = result.status === 'PASS' ? '[OK]' : '[XX]';
            console.log(testNum.toString().padStart(2) + '. ' + statusIcon + ' ' + result.message);
            if (result.status === 'FAIL') {
                console.log('     期望: ' + result.expected);
                console.log('     实际: ' + result.actual);
            }
            testNum++;
        }

        const failedTests = [];
        for (let i = 0; i < this.testResults.length; i++) {
            if (this.testResults[i].status === 'FAIL') {
                failedTests.push(this.testResults[i]);
            }
        }

        if (failedTests.length > 0) {
            console.log('\n' + '='.repeat(80));
            console.log('失败用例明细:');
            console.log('='.repeat(80));
            for (let i = 0; i < failedTests.length; i++) {
                console.log('\n失败用例 #' + (i + 1) + ':');
                console.log('  描述: ' + failedTests[i].message);
                console.log('  期望: ' + failedTests[i].expected);
                console.log('  实际: ' + failedTests[i].actual);
            }
        }

        console.log('\n' + '='.repeat(80));
        if (this.failed === 0) {
            console.log('所有测试通过!');
        } else {
            console.log('有 ' + this.failed + ' 个测试失败');
        }
        console.log('='.repeat(80) + '\n');
    }
}

console.log('古代天文历法日晷模拟 - 重构验证测试\n');
const runner = new TestRunner();

console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
console.log('测试组 1: 浑天模型 - 节气系统验证');
console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');

console.log('\n测试 1.1: HunTianModel 全局对象存在');
runner.assertDefined(typeof HunTianModel, 'HunTianModel 对象已定义');

console.log('\n测试 1.2: 节气表包含24节气');
runner.assert(HunTianModel.JIEQI_TABLE.length === 24,
    '节气表包含24节气', '24个', HunTianModel.JIEQI_TABLE.length + '个');

console.log('\n测试 1.3: 十二时辰表存在');
runner.assert(HunTianModel.SHICHEN_TABLE.length === 12,
    '十二时辰表包含12个', '12个', HunTianModel.SHICHEN_TABLE.length + '个');

console.log('\n测试 1.4: 黄赤交角定义');
runner.assertWithinRange(HunTianModel.HUANGCHI_JIAOJIAO, 23, 24,
    '黄赤交角在23°-24°范围内');
console.log('   黄赤交角: ' + HunTianModel.HUANGCHI_JIAOJIAO + '°');

console.log('\n测试 1.5: 节气赤纬角计算');
const springChiWei = HunTianModel.jieQiChiWei(0);
const summerChiWei = HunTianModel.jieQiChiWei(6);
const winterChiWei = HunTianModel.jieQiChiWei(18);
console.log('   春分赤纬: ' + springChiWei.toFixed(2) + '°');
console.log('   夏至赤纬: ' + summerChiWei.toFixed(2) + '°');
console.log('   冬至赤纬: ' + winterChiWei.toFixed(2) + '°');
runner.assertWithinRange(springChiWei, -1, 1, '春分赤纬角在0°附近');
runner.assertWithinRange(summerChiWei, 22, 24, '夏至赤纬角在+23.44°附近');
runner.assertWithinRange(winterChiWei, -24, -22, '冬至赤纬角在-23.44°附近');

console.log('\n测试 1.6: 时辰计算');
const shichen12 = HunTianModel.shiChenInfo(12);
const shichen0 = HunTianModel.shiChenInfo(0);
console.log('   12点: ' + shichen12.name + '时(' + shichen12.alias + ')');
console.log('   0点: ' + shichen0.name + '时(' + shichen0.alias + ')');
runner.assert(shichen12.name === '午', '12点为午时');
runner.assert(shichen0.name === '子', '0点为子时');

console.log('\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
console.log('测试组 2: 浑天模型 - 太阳位置计算');
console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');

console.log('\n测试 2.1: 太阳位置返回完整浑天数据');
const sunPos = HunTianModel.taiYangWeiZhi(39.9, 12, 6, 116.4);
console.log('   返回字段:', Object.keys(sunPos).join(', '));
runner.assertDefined(sunPos.taiYangGaoDu, '太阳高度已计算');
runner.assertDefined(sunPos.taiYangFangWei, '太阳方位已计算');
runner.assertDefined(sunPos.shiJiao, '时角已计算');
runner.assertDefined(sunPos.chiWei, '赤纬已计算');
runner.assertDefined(sunPos.huangJing, '黄经已计算');

console.log('\n测试 2.2: 夏至正午太阳高度 > 春分正午太阳高度');
const springPos = HunTianModel.taiYangWeiZhi(39.9, 12, 0);
const summerPos = HunTianModel.taiYangWeiZhi(39.9, 12, 6);
console.log('   春分正午高度: ' + springPos.taiYangGaoDu.toFixed(2) + '°');
console.log('   夏至正午高度: ' + summerPos.taiYangGaoDu.toFixed(2) + '°');
runner.assertGreaterThan(summerPos.taiYangGaoDu, springPos.taiYangGaoDu,
    '夏至正午太阳高度高于春分');

console.log('\n测试 2.3: 不同纬度太阳位置不同');
const lowLatPos = HunTianModel.taiYangWeiZhi(20, 12, 0);
const highLatPos = HunTianModel.taiYangWeiZhi(50, 12, 0);
console.log('   20°N正午高度: ' + lowLatPos.taiYangGaoDu.toFixed(2) + '°');
console.log('   50°N正午高度: ' + highLatPos.taiYangGaoDu.toFixed(2) + '°');
runner.assertGreaterThan(lowLatPos.taiYangGaoDu, highLatPos.taiYangGaoDu,
    '低纬度太阳高度高于高纬度');

console.log('\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
console.log('测试组 3: 浑天模型 - 赤道日晷投影');
console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');

console.log('\n测试 3.1: 晷影计算');
const shadow = HunTianModel.guiYing(100, 45, 180);
console.log('   45°太阳高度晷影长度: ' + shadow.length.toFixed(2));
runner.assertDefined(shadow.length, '晷影长度已计算');
runner.assert(shadow.visible, '太阳在地上时晷影可见', 'visible=true', shadow.visible ? 'visible=true' : 'visible=false');

console.log('\n测试 3.2: 纬度不同投影位置不同');
const proj20 = HunTianModel.hengBiaoTouYing(20, 100, 100);
const proj50 = HunTianModel.hengBiaoTouYing(50, 100, 100);
console.log('   20°N投影Y: ' + proj20.y.toFixed(2));
console.log('   50°N投影Y: ' + proj50.y.toFixed(2));
runner.assertNotEqual(proj20.y, proj50.y,
    '不同纬度投影位置不同', 0.01);

console.log('\n测试 3.3: 时刻刻度随纬度变化');
const mark20 = HunTianModel.riGuiKeDu(20, 15, 100, 200);
const mark50 = HunTianModel.riGuiKeDu(50, 15, 100, 200);
console.log('   20°N 15点刻度Y: ' + mark20.y.toFixed(2));
console.log('   50°N 15点刻度Y: ' + mark50.y.toFixed(2));
runner.assertNotEqual(mark20.y, mark50.y,
    '不同纬度时刻刻度位置不同', 0.01);

console.log('\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
console.log('测试组 4: 浑天模型 - 时刻误差');
console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');

console.log('\n测试 4.1: 均时差计算');
const eotSpring = HunTianModel.suiCha(0);
const eotSummer = HunTianModel.suiCha(6);
console.log('   春分均时差: ' + eotSpring.toFixed(2) + ' 分钟');
console.log('   夏至均时差: ' + eotSummer.toFixed(2) + ' 分钟');
runner.assertWithinRange(eotSpring, -20, 20,
    '春分均时差在合理范围内');

console.log('\n测试 4.2: 真太阳时计算');
const zhen = HunTianModel.zhenTaiYangShi(12, 0, 116.4);
console.log('   真太阳时: ' + zhen.toFixed(4) + ' 小时');
runner.assertDefined(zhen, '真太阳时已计算');

console.log('\n测试 4.3: 时刻误差结构完整');
const wucha = HunTianModel.shiKeWuCha(12, 0, 116.4);
console.log('   误差字段:', Object.keys(wucha).join(', '));
runner.assertDefined(wucha.pingTaiYangShi, '平太阳时');
runner.assertDefined(wucha.zhenTaiYangShi, '真太阳时');
runner.assertDefined(wucha.suiCha, '均时差');
runner.assertDefined(wucha.wuCha, '时刻误差');

console.log('\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
console.log('测试组 5: 浑天模型 - 快照完整数据结构');
console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');

console.log('\n测试 5.1: 快照数据结构完整');
const fullData = HunTianModel.computeSnapshotData(39.9, 12, 0, 100, 116.4);
console.log('   顶层结构:', Object.keys(fullData).join(', '));
runner.assertDefined(fullData.hunTian, '浑天数据');
runner.assertDefined(fullData.guiYing, '晷影数据');
runner.assertDefined(fullData.touYing, '投影数据');
runner.assertDefined(fullData.shiKe, '时刻数据');
runner.assertDefined(fullData.jieQi, '节气数据');
runner.assertDefined(fullData.diLi, '地理数据');
runner.assertDefined(fullData.suanFa, '算法说明');

console.log('\n测试 5.2: 浑天数据包含纬度投影字段');
runner.assertDefined(fullData.touYing.x, '投影X坐标');
runner.assertDefined(fullData.touYing.y, '投影Y坐标');
runner.assertDefined(fullData.touYing.weiDu, '投影纬度');
console.log('   投影纬度: ' + fullData.touYing.weiDu + '°');

console.log('\n测试 5.3: 时刻数据包含误差');
runner.assertDefined(fullData.shiKe.wuCha, '时刻误差');
runner.assertDefined(fullData.shiKe.shiChen, '时辰');
console.log('   时刻误差: ' + fullData.shiKe.wuCha.toFixed(2) + ' 分钟');
console.log('   当前时辰: ' + fullData.shiKe.shiChen + '时');

console.log('\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
console.log('测试组 6: Astronomy 兼容层验证');
console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');

console.log('\n测试 6.1: Astronomy 兼容层存在');
runner.assertDefined(typeof Astronomy, 'Astronomy 对象已定义');

console.log('\n测试 6.2: Astronomy 兼容层函数完整');
const astPos = Astronomy.calculateSunPosition(39.9, 12, 0);
console.log('   兼容层太阳位置字段:', Object.keys(astPos).join(', '));
runner.assertDefined(astPos.altitude, 'altitude 兼容');
runner.assertDefined(astPos.azimuth, 'azimuth 兼容');
runner.assertDefined(astPos.declination, 'declination 兼容');
runner.assertDefined(astPos.hourAngle, 'hourAngle 兼容');
runner.assertDefined(astPos.solarLongitude, 'solarLongitude 兼容');

console.log('\n测试 6.3: Astronomy 兼容层 computeSnapshotData');
const astSnap = Astronomy.computeSnapshotData(39.9, 12, 0, 100);
runner.assertDefined(astSnap.hunTian, '浑天数据通过兼容层访问');

console.log('\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
console.log('测试组 7: 日影轨迹');
console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');

console.log('\n测试 7.1: 日影轨迹生成');
const pathSpring = HunTianModel.riYingGuiJi(39.9, 0, 100);
console.log('   春分轨迹点数: ' + pathSpring.length);
runner.assert(pathSpring.length > 0, '春分日影轨迹非空', '>0', pathSpring.length);

console.log('\n测试 7.2: 不同节气轨迹不同');
const pathSummer = HunTianModel.riYingGuiJi(39.9, 6, 100);
console.log('   夏至轨迹点数: ' + pathSummer.length);
if (pathSpring.length > 0 && pathSummer.length > 0) {
    runner.assertNotEqual(pathSpring[0].y, pathSummer[0].y,
        '春分与夏至轨迹起始点不同', 0.01);
} else {
    runner.assert(false, '轨迹生成失败', '有效轨迹点', '轨迹为空');
}

runner.printResults();

process.exit(runner.failed > 0 ? 1 : 0);
