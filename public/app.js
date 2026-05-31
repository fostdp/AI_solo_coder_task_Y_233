function SundialApp() {
    this.renderer = new SundialRenderer('sundialCanvas');
    this.latitude = 39.9;
    this.hour = 12;
    this.solarTermIndex = 0;
    this.isAnimating = false;
    this.animationSpeed = 10;
    this.animationFrameId = null;
    this.lastTime = 0;
    
    this.presetCities = [
        { name: '北京', lat: 39.9, lng: 116.4 },
        { name: '上海', lat: 31.2, lng: 121.5 },
        { name: '广州', lat: 23.1, lng: 113.3 },
        { name: '成都', lat: 30.7, lng: 104.1 },
        { name: '西安', lat: 34.3, lng: 108.9 },
        { name: '哈尔滨', lat: 45.8, lng: 126.6 },
        { name: '海口', lat: 20.0, lng: 110.3 },
        { name: '乌鲁木齐', lat: 43.8, lng: 87.6 }
    ];
    
    this.initElements();
    this.initSolarTermSelect();
    this.initCityPresets();
    this.bindEvents();
    this.update();
    this.loadSnapshots();
}

SundialApp.prototype.initElements = function() {
    this.latitudeInput = document.getElementById('latitude');
    this.latitudeValue = document.getElementById('latitudeValue');
    this.longitudeInput = document.getElementById('longitude');
    this.solarTermSelect = document.getElementById('solarTerm');
    this.solarTermInfo = document.getElementById('solarTermInfo');
    this.hourInput = document.getElementById('hour');
    this.hourValue = document.getElementById('hourValue');
    this.animationToggle = document.getElementById('animationToggle');
    this.animationSpeedInput = document.getElementById('animationSpeed');
    this.speedValue = document.getElementById('speedValue');
    this.saveSnapshotBtn = document.getElementById('saveSnapshot');
    this.refreshSnapshotsBtn = document.getElementById('refreshSnapshots');
    this.clearTrailBtn = document.getElementById('clearTrail');
    this.analyzeBtn = document.getElementById('analyzeBtn');
    this.snapshotsList = document.getElementById('snapshotsList');
    this.analysisContent = document.getElementById('analysisContent');
    this.cityPresets = document.getElementById('cityPresets');
    
    this.azimuthDisplay = document.getElementById('azimuth');
    this.altitudeDisplay = document.getElementById('altitude');
    this.shadowLengthDisplay = document.getElementById('shadowLength');
    this.shichenDisplay = document.getElementById('shichen');
    this.timeErrorDisplay = document.getElementById('timeError');
    this.declinationDisplay = document.getElementById('declination');
    this.solarLongitudeDisplay = document.getElementById('solarLongitude');
};

SundialApp.prototype.initSolarTermSelect = function() {
    var html = '';
    for (var i = 0; i < 24; i++) {
        var info = HunTianModel.jieQiInfo(i);
        html += '<option value="' + i + '">' + info.name + ' (' + info.qiHou + ')</option>';
    }
    this.solarTermSelect.innerHTML = html;
    this.solarTermSelect.value = '0';
};

SundialApp.prototype.initCityPresets = function() {
    var html = '';
    for (var i = 0; i < this.presetCities.length; i++) {
        var city = this.presetCities[i];
        html += '<button class="city-btn" data-lat="' + city.lat + '" data-lng="' + city.lng + '">' + city.name + '</button>';
    }
    this.cityPresets.innerHTML = html;
};

SundialApp.prototype.bindEvents = function() {
    var self = this;
    
    this.latitudeInput.addEventListener('input', function(e) {
        self.latitude = parseFloat(e.target.value);
        self.latitudeValue.textContent = self.latitude.toFixed(1) + '° N';
        self.renderer.clearTrail();
        self.update();
    });

    this.longitudeInput.addEventListener('input', function(e) {
        self.update();
    });

    this.solarTermSelect.addEventListener('change', function(e) {
        self.solarTermIndex = parseInt(e.target.value);
        self.renderer.clearTrail();
        self.updateSolarTermInfo();
        self.update();
    });

    this.hourInput.addEventListener('input', function(e) {
        self.hour = parseFloat(e.target.value);
        self.hourValue.textContent = Astronomy.formatTime(self.hour);
        self.update();
    });

    this.animationToggle.addEventListener('change', function(e) {
        self.isAnimating = e.target.checked;
        if (self.isAnimating) {
            self.startAnimation();
        } else {
            self.stopAnimation();
        }
    });

    this.animationSpeedInput.addEventListener('input', function(e) {
        self.animationSpeed = parseInt(e.target.value);
        self.speedValue.textContent = self.animationSpeed + 'x';
    });

    this.saveSnapshotBtn.addEventListener('click', function() {
        self.saveSnapshot();
    });

    this.refreshSnapshotsBtn.addEventListener('click', function() {
        self.loadSnapshots();
    });

    this.clearTrailBtn.addEventListener('click', function() {
        self.renderer.clearTrail();
        self.update();
    });

    this.analyzeBtn.addEventListener('click', function() {
        self.showAnalysis();
    });

    this.cityPresets.addEventListener('click', function(e) {
        if (e.target.classList.contains('city-btn')) {
            var lat = parseFloat(e.target.dataset.lat);
            var lng = parseFloat(e.target.dataset.lng);
            self.latitude = lat;
            self.latitudeInput.value = lat;
            self.latitudeValue.textContent = lat.toFixed(1) + '° N';
            self.longitudeInput.value = lng;
            self.renderer.clearTrail();
            self.update();
        }
    });
};

SundialApp.prototype.updateSolarTermInfo = function() {
    var info = HunTianModel.jieQiInfo(this.solarTermIndex);
    var decl = HunTianModel.jieQiChiWei(this.solarTermIndex);
    var eot = HunTianModel.suiCha(this.solarTermIndex);
    
    this.solarTermInfo.innerHTML = 
        '<div class="term-info-name">' + info.name + ' - ' + info.qiHou + '</div>' +
        '<div class="term-info-detail">黄经: ' + info.huangJing + '° | 赤纬: ' + decl.toFixed(2) + '° | 均时差: ' + 
        (eot > 0 ? '+' : '') + eot.toFixed(1) + '分</div>';
};

SundialApp.prototype.update = function() {
    var result = this.renderer.render(this.latitude, this.hour, this.solarTermIndex);
    this.updateInfoDisplay(result);
};

SundialApp.prototype.updateInfoDisplay = function(result) {
    var sunPosition = result.sunPosition;
    var shadow = result.shadow;
    
    this.azimuthDisplay.textContent = sunPosition.azimuth.toFixed(2) + '°';
    this.altitudeDisplay.textContent = sunPosition.altitude.toFixed(2) + '°';
    this.shadowLengthDisplay.textContent = shadow.visible ? 
        shadow.length.toFixed(2) + ' 圭' : '太阳在地平线下';
    
    var shichen = HunTianModel.shiChenInfo(this.hour);
    var err = Astronomy.calculateEquationOfTime(this.solarTermIndex);
    this.shichenDisplay.textContent = shichen.name + '时 ' + shichen.alias;
    this.timeErrorDisplay.textContent = err > 0 ? '+' + err.toFixed(1) + '分' : err.toFixed(1) + '分';
    
    this.declinationDisplay.textContent = sunPosition.declination.toFixed(2) + '°';
    this.solarLongitudeDisplay.textContent = sunPosition.solarLongitude.toFixed(0) + '°';
};

SundialApp.prototype.startAnimation = function() {
    this.lastTime = performance.now();
    this.animate();
};

SundialApp.prototype.stopAnimation = function() {
    if (this.animationFrameId) {
        cancelAnimationFrame(this.animationFrameId);
        this.animationFrameId = null;
    }
};

SundialApp.prototype.animate = function(currentTime) {
    if (!this.isAnimating) return;
    
    if (!currentTime) currentTime = performance.now();
    
    var deltaTime = (currentTime - this.lastTime) / 1000;
    this.lastTime = currentTime;

    this.hour += deltaTime * this.animationSpeed * 0.5;
    
    if (this.hour > 19) {
        this.hour = 5;
    }
    if (this.hour < 5) {
        this.hour = 19;
    }

    this.hourInput.value = this.hour;
    this.hourValue.textContent = Astronomy.formatTime(this.hour);
    
    this.update();

    var self = this;
    this.animationFrameId = requestAnimationFrame(function(t) {
        self.animate(t);
    });
};

SundialApp.prototype.showAnalysis = function() {
    var self = this;
    var lng = parseFloat(this.longitudeInput.value) || 116.4;
    
    fetch('/api/analysis/precision?latitude=' + this.latitude + 
          '&solarTermIndex=' + this.solarTermIndex +
          '&longitude=' + lng)
    .then(function(response) {
        return response.json();
    })
    .then(function(result) {
        if (result.success) {
            self.renderAnalysis(result.data);
        } else {
            alert('分析失败：' + result.error);
        }
    })
    .catch(function(error) {
        alert('分析失败：' + error.message);
    });
};

SundialApp.prototype.renderAnalysis = function(data) {
    var html = '<div class="analysis-header">精度分析报告</div>';
    
    html += '<div class="analysis-section">';
    html += '<div class="analysis-title">太阳位置精度</div>';
    html += '<div class="analysis-item"><span>正午太阳高度:</span><span>' + data.noonAltitude.toFixed(2) + '°</span></div>';
    html += '<div class="analysis-item"><span>正午晷影长度:</span><span>' + data.noonShadowLength.toFixed(2) + ' 圭</span></div>';
    html += '<div class="analysis-item"><span>昼长:</span><span>' + data.dayLength.toFixed(1) + ' 小时</span></div>';
    html += '</div>';
    
    html += '<div class="analysis-section">';
    html += '<div class="analysis-title">时刻误差分析</div>';
    html += '<div class="analysis-item"><span>均时差:</span><span>' + 
        (data.equationOfTime > 0 ? '+' : '') + data.equationOfTime.toFixed(2) + ' 分</span></div>';
    html += '<div class="analysis-item"><span>经度修正:</span><span>' + 
        (data.longitudeCorrection > 0 ? '+' : '') + data.longitudeCorrection.toFixed(2) + ' 分</span></div>';
    html += '<div class="analysis-item"><span>总时刻误差:</span><span>' + 
        (data.totalTimeError > 0 ? '+' : '') + data.totalTimeError.toFixed(2) + ' 分</span></div>';
    html += '</div>';
    
    html += '<div class="analysis-section">';
    html += '<div class="analysis-title">节气对比</div>';
    html += '<div class="analysis-item"><span>夏至影长:</span><span>' + data.summerShadow.toFixed(2) + ' 圭</span></div>';
    html += '<div class="analysis-item"><span>冬至影长:</span><span>' + data.winterShadow.toFixed(2) + ' 圭</span></div>';
    html += '<div class="analysis-item"><span>影长比(冬/夏):</span><span>' + data.shadowRatio.toFixed(2) + '</span></div>';
    html += '</div>';
    
    html += '<div class="analysis-section">';
    html += '<div class="analysis-title">纬度影响</div>';
    html += '<div class="analysis-item"><span>10°N影长:</span><span>' + data.latitudeComparison[0].shadow.toFixed(2) + ' 圭</span></div>';
    html += '<div class="analysis-item"><span>30°N影长:</span><span>' + data.latitudeComparison[2].shadow.toFixed(2) + ' 圭</span></div>';
    html += '<div class="analysis-item"><span>50°N影长:</span><span>' + data.latitudeComparison[4].shadow.toFixed(2) + ' 圭</span></div>';
    html += '</div>';
    
    this.analysisContent.innerHTML = html;
    document.getElementById('analysisPanel').style.display = 'block';
};

SundialApp.prototype.saveSnapshot = function() {
    var self = this;
    var lng = parseFloat(this.longitudeInput.value) || 116.4;
    var fullData = Astronomy.computeSnapshotData(
        this.latitude,
        this.hour,
        this.solarTermIndex,
        this.renderer.gnomonLength,
        lng
    );

    var snapshotData = {
        name: fullData.jieQi.name + ' ' + Astronomy.formatTime(this.hour),
        latitude: this.latitude,
        longitude: lng,
        solarTerm: fullData.jieQi.name,
        solarTermIndex: this.solarTermIndex,
        hour: this.hour,
        shadowX: fullData.guiYing.x,
        shadowY: fullData.guiYing.y,
        azimuth: fullData.hunTian.taiYangFangWei,
        altitude: fullData.hunTian.taiYangGaoDu,
        snapshotData: fullData
    };

    fetch('/api/snapshot', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(snapshotData)
    }).then(function(response) {
        return response.json();
    }).then(function(result) {
        if (result.success) {
            alert('快照保存成功！');
            self.loadSnapshots();
        } else {
            alert('保存失败：' + result.error);
        }
    }).catch(function(error) {
        alert('保存失败：' + error.message);
    });
};

SundialApp.prototype.loadSnapshots = function() {
    var self = this;
    fetch('/api/snapshot?limit=20')
    .then(function(response) {
        return response.json();
    })
    .then(function(result) {
        if (result.success && result.data.length > 0) {
            self.renderSnapshots(result.data);
        } else {
            self.snapshotsList.innerHTML = '<p style="color: #888; text-align: center; padding: 20px;">暂无快照</p>';
        }
    })
    .catch(function(error) {
        console.error('加载快照失败:', error);
        self.snapshotsList.innerHTML = '<p style="color: #f44; text-align: center; padding: 20px;">加载失败</p>';
    });
};

SundialApp.prototype.renderSnapshots = function(snapshots) {
    var html = '';
    var self = this;
    
    for (var i = 0; i < snapshots.length; i++) {
        var snapshot = snapshots[i];
        var shichen = snapshot.shichen || HunTianModel.shiChenInfo(snapshot.hour).name;
        var timeErr = snapshot.time_error !== undefined && snapshot.time_error !== null ? 
            snapshot.time_error.toFixed(1) : '—';
        var errSign = snapshot.time_error > 0 ? '+' : '';
        html += '<div class="snapshot-item" data-id="' + snapshot.id + '">' +
            '<div class="snapshot-name">' + snapshot.name + '</div>' +
            '<div class="snapshot-info">' +
            '纬: ' + snapshot.latitude.toFixed(1) + '° | ' +
            snapshot.solar_term + ' | ' +
            Astronomy.formatTime(snapshot.hour) +
            '</div>' +
            '<div class="snapshot-meta">' +
            '辰: ' + shichen + '时 | 差: ' + errSign + timeErr + '分' +
            '</div>' +
            '</div>';
    }
    
    this.snapshotsList.innerHTML = html;

    var items = this.snapshotsList.querySelectorAll('.snapshot-item');
    for (var j = 0; j < items.length; j++) {
        (function(item) {
            item.addEventListener('click', function() {
                var id = parseInt(item.dataset.id);
                var snapshot = snapshots.find(function(s) { return s.id === id; });
                if (snapshot) {
                    self.loadSnapshot(snapshot);
                }
            });
        })(items[j]);
    }
};

SundialApp.prototype.loadSnapshot = function(snapshot) {
    this.latitude = snapshot.latitude;
    this.hour = snapshot.hour;
    
    var termIndex = Astronomy.solarTerms.indexOf(snapshot.solar_term);
    if (termIndex >= 0) {
        this.solarTermIndex = termIndex;
    }

    this.latitudeInput.value = this.latitude;
    this.latitudeValue.textContent = this.latitude.toFixed(1) + '° N';
    if (snapshot.longitude) {
        this.longitudeInput.value = snapshot.longitude;
    }
    this.solarTermSelect.value = this.solarTermIndex;
    this.hourInput.value = this.hour;
    this.hourValue.textContent = Astronomy.formatTime(this.hour);

    this.updateSolarTermInfo();
    this.renderer.clearTrail();
    this.update();
};

document.addEventListener('DOMContentLoaded', function() {
    new SundialApp();
});
