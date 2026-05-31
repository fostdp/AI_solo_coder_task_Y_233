const http = require('http');

function apiTest(path, description) {
    return new Promise((resolve, reject) => {
        const options = {
            hostname: 'localhost',
            port: 3003,
            path: path,
            method: 'GET',
            headers: {
                'Content-Type': 'application/json'
            }
        };

        const startTime = Date.now();
        const req = http.request(options, (res) => {
            let data = '';
            res.on('data', (chunk) => { data += chunk; });
            res.on('end', () => {
                const duration = Date.now() - startTime;
                try {
                    const result = JSON.parse(data);
                    console.log(`✓ ${description}`);
                    console.log(`  状态: ${result.success ? '成功' : '失败'}`);
                    console.log(`  耗时: ${duration}ms`);
                    console.log(`  消息: ${result.message}`);
                    if (result.data) {
                        const keys = Object.keys(result.data);
                        console.log(`  字段: ${keys.slice(0, 5).join(', ')}${keys.length > 5 ? '...' : ''}`);
                    }
                    console.log('');
                    resolve({ success: true, result, duration });
                } catch (e) {
                    console.log(`✗ ${description} - JSON解析失败`);
                    console.log(`  响应: ${data.slice(0, 200)}`);
                    console.log('');
                    reject(e);
                }
            });
        });

        req.on('error', (e) => {
            console.log(`✗ ${description} - 请求失败: ${e.message}`);
            console.log('');
            reject(e);
        });

        req.end();
    });
}

function postApiTest(path, data, description) {
    return new Promise((resolve, reject) => {
        const postData = JSON.stringify(data);
        const options = {
            hostname: 'localhost',
            port: 3003,
            path: path,
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Content-Length': Buffer.byteLength(postData)
            }
        };

        const startTime = Date.now();
        const req = http.request(options, (res) => {
            let responseData = '';
            res.on('data', (chunk) => { responseData += chunk; });
            res.on('end', () => {
                const duration = Date.now() - startTime;
                try {
                    const result = JSON.parse(responseData);
                    console.log(`✓ ${description}`);
                    console.log(`  状态: ${result.success ? '成功' : '失败'}`);
                    console.log(`  耗时: ${duration}ms`);
                    console.log(`  消息: ${result.message}`);
                    if (result.data) {
                        const keys = Object.keys(result.data);
                        console.log(`  字段: ${keys.slice(0, 5).join(', ')}${keys.length > 5 ? '...' : ''}`);
                    }
                    console.log('');
                    resolve({ success: true, result, duration });
                } catch (e) {
                    console.log(`✗ ${description} - JSON解析失败`);
                    console.log(`  响应: ${responseData.slice(0, 200)}`);
                    console.log('');
                    reject(e);
                }
            });
        });

        req.on('error', (e) => {
            console.log(`✗ ${description} - 请求失败: ${e.message}`);
            console.log('');
            reject(e);
        });

        req.write(postData);
        req.end();
    });
}

async function runAllTests() {
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('后端API测试 - 古代天文历法日晷模拟');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');

    const results = [];
    let passed = 0;
    let failed = 0;

    try {
        const r1 = await apiTest('/api/health', '健康检查');
        passed++;
        results.push(r1);
    } catch (e) { failed++; }

    try {
        const r2 = await apiTest('/api/config', '获取配置信息');
        passed++;
        results.push(r2);
    } catch (e) { failed++; }

    try {
        const r3 = await apiTest('/api/ancient/solar-terms', '获取二十四节气数据');
        passed++;
        results.push(r3);
    } catch (e) { failed++; }

    try {
        const r4 = await apiTest('/api/ancient/shichen', '获取十二时辰数据');
        passed++;
        results.push(r4);
    } catch (e) { failed++; }

    try {
        const r5 = await apiTest('/api/astronomy/sun-position?latitude=39.9&hour=12&solarTermIndex=6', 
            '太阳位置计算（夏至正午）');
        passed++;
        results.push(r5);
    } catch (e) { failed++; }

    try {
        const r6 = await apiTest('/api/analysis/precision?latitude=39.9&solarTermIndex=0&longitude=116.4',
            '精度分析（春分，北京）');
        passed++;
        results.push(r6);
    } catch (e) { failed++; }

    try {
        const r7 = await apiTest('/api/analysis/compare-terms?latitude=39.9',
            '二十四节气对比分析');
        passed++;
        results.push(r7);
    } catch (e) { failed++; }

    try {
        const r8 = await apiTest('/api/analysis/history?limit=5',
            '获取历史分析记录');
        passed++;
        results.push(r8);
    } catch (e) { failed++; }

    try {
        const r9 = await postApiTest('/api/geographic', {
            name: '测试城市',
            latitude: 34.5,
            longitude: 108.9
        }, '保存地理参数');
        passed++;
        results.push(r9);
    } catch (e) { failed++; }

    try {
        const r10 = await apiTest('/api/geographic', '获取地理参数列表');
        passed++;
        results.push(r10);
    } catch (e) { failed++; }

    try {
        const r11 = await postApiTest('/api/snapshot', {
            name: '测试快照',
            latitude: 39.9,
            longitude: 116.4,
            solarTerm: '夏至',
            hour: 12,
            shadowX: 0,
            shadowY: 100,
            azimuth: 180,
            altitude: 73.5
        }, '保存日影快照');
        passed++;
        results.push(r11);
    } catch (e) { failed++; }

    try {
        const r12 = await apiTest('/api/snapshot?limit=5', '获取快照列表');
        passed++;
        results.push(r12);
    } catch (e) { failed++; }

    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log(`测试完成: 通过 ${passed}/${passed + failed}`);
    if (failed === 0) {
        console.log('所有API测试通过！');
    } else {
        console.log(`有 ${failed} 个测试失败`);
    }

    const avgDuration = results.reduce((sum, r) => sum + r.duration, 0) / results.length;
    console.log(`平均响应时间: ${avgDuration.toFixed(0)}ms`);
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');

    process.exit(failed > 0 ? 1 : 0);
}

runAllTests().catch(e => {
    console.error('测试执行失败:', e.message);
    process.exit(1);
});
