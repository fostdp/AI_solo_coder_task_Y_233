function SundialRenderer(canvasId) {
    this.canvas = document.getElementById(canvasId);
    this.ctx = this.canvas.getContext('2d');
    this.centerX = this.canvas.width / 2;
    this.centerY = this.canvas.height / 2;
    this.radius = Math.min(this.centerX, this.centerY) - 30;
    this.gnomonLength = this.radius * 0.3;
    this.scale = this.radius * 0.7;
    this.shadowTrail = [];
    this.maxTrailLength = 50;
    this.lastHour = null;
}

SundialRenderer.prototype.clear = function() {
    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
};

SundialRenderer.prototype.clearTrail = function() {
    this.shadowTrail = [];
    this.lastHour = null;
};

SundialRenderer.prototype.addToTrail = function(shadowX, shadowY, hour) {
    if (this.lastHour !== null && Math.abs(hour - this.lastHour) > 1) {
        this.shadowTrail = [];
    }
    this.shadowTrail.push({ x: shadowX, y: shadowY, hour: hour });
    if (this.shadowTrail.length > this.maxTrailLength) {
        this.shadowTrail.shift();
    }
    this.lastHour = hour;
};

SundialRenderer.prototype.drawBackground = function() {
    var gradient = this.ctx.createRadialGradient(
        this.centerX, this.centerY, 0,
        this.centerX, this.centerY, this.radius
    );
    gradient.addColorStop(0, '#3d3d29');
    gradient.addColorStop(0.7, '#2d2d1f');
    gradient.addColorStop(1, '#1a1a12');

    this.ctx.beginPath();
    this.ctx.arc(this.centerX, this.centerY, this.radius, 0, Math.PI * 2);
    this.ctx.fillStyle = gradient;
    this.ctx.fill();

    this.ctx.beginPath();
    this.ctx.arc(this.centerX, this.centerY, this.radius, 0, Math.PI * 2);
    this.ctx.strokeStyle = '#d4a574';
    this.ctx.lineWidth = 4;
    this.ctx.stroke();

    this.ctx.beginPath();
    this.ctx.arc(this.centerX, this.centerY, this.radius - 8, 0, Math.PI * 2);
    this.ctx.strokeStyle = '#8b6914';
    this.ctx.lineWidth = 2;
    this.ctx.stroke();
};

SundialRenderer.prototype.drawBagua = function() {
    var bagua = ['乾', '兑', '离', '震', '巽', '坎', '艮', '坤'];
    var textR = this.radius - 85;

    this.ctx.font = '14px "Microsoft YaHei"';
    this.ctx.fillStyle = 'rgba(184, 134, 11, 0.6)';
    this.ctx.textAlign = 'center';
    this.ctx.textBaseline = 'middle';

    for (var i = 0; i < 8; i++) {
        var angle = (i / 8) * Math.PI * 2 - Math.PI / 2;
        var tx = this.centerX + Math.sin(angle) * textR;
        var ty = this.centerY - Math.cos(angle) * textR;
        this.ctx.fillText(bagua[i], tx, ty);
    }
};

SundialRenderer.prototype.drawEarthlyBranches = function() {
    var branches = ['子', '丑', '寅', '卯', '辰', '巳', '午', '未', '申', '酉', '戌', '亥'];
    var textR = this.radius - 105;

    this.ctx.font = '12px "Microsoft YaHei"';
    this.ctx.fillStyle = 'rgba(212, 165, 116, 0.7)';
    this.ctx.textAlign = 'center';
    this.ctx.textBaseline = 'middle';

    for (var i = 0; i < 12; i++) {
        var angle = (i / 12) * Math.PI * 2 - Math.PI / 2;
        var tx = this.centerX + Math.sin(angle) * textR;
        var ty = this.centerY - Math.cos(angle) * textR;
        this.ctx.fillText(branches[i], tx, ty);
    }
};

SundialRenderer.prototype.drawHourMarks = function(latitude) {
    this.ctx.save();
    this.ctx.translate(this.centerX, this.centerY);

    var innerR = this.radius - 50;
    var outerR = this.radius - 20;
    var textR = this.radius - 70;

    for (var hour = 5; hour <= 19; hour++) {
        for (var minute = 0; minute < 60; minute += 15) {
            var h = hour + minute / 60;
            var innerMark = Astronomy.calculateSundialHourMark(latitude, h, this.gnomonLength, innerR);
            var outerMark = Astronomy.calculateSundialHourMark(latitude, h, this.gnomonLength, outerR);

            var scale = this.scale / this.gnomonLength;
            var x1 = innerMark.x * scale;
            var y1 = innerMark.y * scale;
            var x2 = outerMark.x * scale;
            var y2 = outerMark.y * scale;

            this.ctx.beginPath();
            this.ctx.moveTo(x1, y1);
            this.ctx.lineTo(x2, y2);
            
            if (minute === 0) {
                this.ctx.strokeStyle = hour === 12 ? '#ffd700' : '#d4a574';
                this.ctx.lineWidth = hour % 3 === 0 ? 3 : 2;
            } else {
                this.ctx.strokeStyle = 'rgba(212, 165, 116, 0.5)';
                this.ctx.lineWidth = 1;
            }
            this.ctx.stroke();

            if (minute === 0 && hour % 3 === 0) {
                var textMark = Astronomy.calculateSundialHourMark(latitude, hour, this.gnomonLength, textR);
                var tx = textMark.x * scale;
                var ty = textMark.y * scale;
                this.ctx.font = 'bold 18px "Microsoft YaHei"';
                this.ctx.fillStyle = '#ffd700';
                this.ctx.textAlign = 'center';
                this.ctx.textBaseline = 'middle';
                this.ctx.fillText(hour.toString(), tx, ty);
            }
        }
    }

    this.ctx.restore();
};

SundialRenderer.prototype.drawCompass = function() {
    var directions = ['北', '东', '南', '西'];
    var angles = [-Math.PI / 2, 0, Math.PI / 2, Math.PI];
    var textR = this.radius + 25;

    this.ctx.font = 'bold 16px "Microsoft YaHei"';
    this.ctx.fillStyle = '#b8860b';
    this.ctx.textAlign = 'center';
    this.ctx.textBaseline = 'middle';

    for (var i = 0; i < 4; i++) {
        var tx = this.centerX + Math.sin(angles[i]) * textR;
        var ty = this.centerY - Math.cos(angles[i]) * textR;
        this.ctx.fillText(directions[i], tx, ty);
    }
};

SundialRenderer.prototype.drawGnomon = function(latitude) {
    var latRad = Astronomy.degToRad(latitude);
    
    this.ctx.save();
    this.ctx.translate(this.centerX, this.centerY);
    
    this.ctx.beginPath();
    this.ctx.ellipse(0, 0, 25, 15, 0, 0, Math.PI * 2);
    var baseGradient = this.ctx.createRadialGradient(0, 0, 0, 0, 0, 25);
    baseGradient.addColorStop(0, '#8b6914');
    baseGradient.addColorStop(1, '#4a3a0a');
    this.ctx.fillStyle = baseGradient;
    this.ctx.fill();
    this.ctx.strokeStyle = '#d4a574';
    this.ctx.lineWidth = 2;
    this.ctx.stroke();

    var gnomonHeight = this.gnomonLength;
    var gnomonTopX = -Math.sin(latRad) * gnomonHeight * 0.5;
    var gnomonTopY = -Math.cos(latRad) * gnomonHeight;

    this.ctx.beginPath();
    this.ctx.moveTo(0, 0);
    this.ctx.lineTo(gnomonTopX, gnomonTopY);
    this.ctx.strokeStyle = '#8b4513';
    this.ctx.lineWidth = 8;
    this.ctx.lineCap = 'round';
    this.ctx.stroke();

    this.ctx.beginPath();
    this.ctx.moveTo(0, 0);
    this.ctx.lineTo(gnomonTopX, gnomonTopY);
    this.ctx.strokeStyle = '#cd853f';
    this.ctx.lineWidth = 4;
    this.ctx.stroke();

    this.ctx.beginPath();
    this.ctx.arc(gnomonTopX, gnomonTopY, 5, 0, Math.PI * 2);
    this.ctx.fillStyle = '#ffd700';
    this.ctx.fill();

    this.ctx.font = '12px "Microsoft YaHei"';
    this.ctx.fillStyle = '#d4a574';
    this.ctx.textAlign = 'left';
    this.ctx.fillText('φ=' + latitude.toFixed(1) + '°', 30, 20);

    this.ctx.restore();
};

SundialRenderer.prototype.drawShadowTrail = function(latitude) {
    if (this.shadowTrail.length < 2) return;

    this.ctx.save();
    this.ctx.translate(this.centerX, this.centerY);

    for (var i = 1; i < this.shadowTrail.length; i++) {
        var prev = this.shadowTrail[i - 1];
        var curr = this.shadowTrail[i];
        
        var alpha = (i / this.shadowTrail.length) * 0.6;
        
        this.ctx.beginPath();
        this.ctx.moveTo(prev.x, prev.y);
        this.ctx.lineTo(curr.x, curr.y);
        this.ctx.strokeStyle = 'rgba(255, 100, 50, ' + alpha + ')';
        this.ctx.lineWidth = 2;
        this.ctx.stroke();
    }

    for (var j = 0; j < this.shadowTrail.length; j += 5) {
        var point = this.shadowTrail[j];
        var alpha = (j / this.shadowTrail.length) * 0.8;
        this.ctx.beginPath();
        this.ctx.arc(point.x, point.y, 3, 0, Math.PI * 2);
        this.ctx.fillStyle = 'rgba(255, 50, 50, ' + alpha + ')';
        this.ctx.fill();
    }

    this.ctx.restore();
};

SundialRenderer.prototype.drawSolarTermLines = function(latitude, solarTermIndex) {
    var highlightTerms = [0, 3, 6, 9, 12, 15, 18, 21];
    var colors = {
        0: '#90EE90',
        3: '#98FB98',
        6: '#FF6347',
        9: '#FFA07A',
        12: '#DDA0DD',
        15: '#E6E6FA',
        18: '#4169E1',
        21: '#87CEEB'
    };

    for (var t = 0; t < highlightTerms.length; t++) {
        var term = highlightTerms[t];
        var path = Astronomy.generateDayPath(latitude, term, this.gnomonLength);
        if (path.length < 2) continue;

        this.ctx.save();
        this.ctx.translate(this.centerX, this.centerY);
        
        var scale = this.scale / this.gnomonLength;
        
        this.ctx.beginPath();
        this.ctx.moveTo(path[0].x * scale, path[0].y * scale);
        
        for (var i = 1; i < path.length; i++) {
            var x = path[i].x * scale;
            var y = path[i].y * scale;
            this.ctx.lineTo(x, y);
        }
        
        var isCurrent = term === solarTermIndex;
        this.ctx.strokeStyle = colors[term];
        this.ctx.lineWidth = isCurrent ? 3 : 1.5;
        this.ctx.globalAlpha = isCurrent ? 1 : 0.4;
        this.ctx.setLineDash(isCurrent ? [] : [5, 5]);
        this.ctx.stroke();

        if (path.length > 0 && isCurrent) {
            for (var p = 0; p < path.length; p += 10) {
                var point = path[p];
                var px = point.x * scale;
                var py = point.y * scale;
                
                this.ctx.beginPath();
                this.ctx.arc(px, py, 2, 0, Math.PI * 2);
                this.ctx.fillStyle = colors[term];
                this.ctx.globalAlpha = 0.6;
                this.ctx.fill();
            }
        }

        if (path.length > 0) {
            var lastPoint = path[path.length - 1];
            var lx = lastPoint.x * scale;
            var ly = lastPoint.y * scale;
            
            this.ctx.font = '12px "Microsoft YaHei"';
            this.ctx.fillStyle = colors[term];
            this.ctx.globalAlpha = 1;
            this.ctx.fillText(Astronomy.getSolarTermName(term), lx + 10, ly);
        }

        this.ctx.restore();
    }
};

SundialRenderer.prototype.drawShadow = function(shadow, latitude, hour) {
    if (!shadow.visible) return;

    var projected = Astronomy.projectDialToCanvas(latitude, shadow.x, shadow.y, this.gnomonLength);
    var shadowX = projected.x * this.scale / this.gnomonLength;
    var shadowY = projected.y * this.scale / this.gnomonLength;

    this.addToTrail(shadowX, shadowY, hour);
    this.drawShadowTrail(latitude);

    this.ctx.save();
    this.ctx.translate(this.centerX, this.centerY);

    var shadowGradient = this.ctx.createLinearGradient(0, 0, shadowX, shadowY);
    shadowGradient.addColorStop(0, 'rgba(0, 0, 0, 0.9)');
    shadowGradient.addColorStop(1, 'rgba(0, 0, 0, 0.3)');

    this.ctx.beginPath();
    this.ctx.moveTo(0, 0);
    this.ctx.lineTo(shadowX, shadowY);
    this.ctx.strokeStyle = shadowGradient;
    this.ctx.lineWidth = 6;
    this.ctx.lineCap = 'round';
    this.ctx.stroke();

    this.ctx.beginPath();
    this.ctx.moveTo(0, 0);
    this.ctx.lineTo(shadowX, shadowY);
    this.ctx.strokeStyle = 'rgba(50, 30, 10, 0.8)';
    this.ctx.lineWidth = 3;
    this.ctx.stroke();

    this.ctx.beginPath();
    this.ctx.arc(shadowX, shadowY, 8, 0, Math.PI * 2);
    var tipGradient = this.ctx.createRadialGradient(shadowX, shadowY, 0, shadowX, shadowY, 8);
    tipGradient.addColorStop(0, 'rgba(255, 50, 50, 0.9)');
    tipGradient.addColorStop(1, 'rgba(255, 50, 50, 0.3)');
    this.ctx.fillStyle = tipGradient;
    this.ctx.fill();

    this.ctx.font = '11px "Microsoft YaHei"';
    this.ctx.fillStyle = '#ff6347';
    this.ctx.textAlign = 'left';
    this.ctx.fillText('L=' + shadow.length.toFixed(1), shadowX + 12, shadowY);

    this.ctx.restore();
};

SundialRenderer.prototype.drawSun = function(altitude, azimuth, latitude, hour) {
    if (altitude <= 0) return;

    var sunDistance = this.radius + 60;
    var azRad = Astronomy.degToRad(azimuth);
    var altFactor = altitude / 90;
    var latRad = Astronomy.degToRad(latitude);
    var latFactor = Math.cos(latRad) * 0.5 + 0.5;
    
    var sunX = this.centerX + Math.sin(azRad) * sunDistance * altFactor;
    var sunY = this.centerY - Math.cos(azRad) * sunDistance * altFactor * latFactor - 30;

    var sunGradient = this.ctx.createRadialGradient(sunX, sunY, 0, sunX, sunY, 40);
    sunGradient.addColorStop(0, 'rgba(255, 255, 200, 1)');
    sunGradient.addColorStop(0.3, 'rgba(255, 200, 50, 0.8)');
    sunGradient.addColorStop(0.6, 'rgba(255, 150, 0, 0.4)');
    sunGradient.addColorStop(1, 'rgba(255, 100, 0, 0)');

    this.ctx.beginPath();
    this.ctx.arc(sunX, sunY, 40, 0, Math.PI * 2);
    this.ctx.fillStyle = sunGradient;
    this.ctx.fill();

    this.ctx.beginPath();
    this.ctx.arc(sunX, sunY, 15, 0, Math.PI * 2);
    this.ctx.fillStyle = '#fff8dc';
    this.ctx.fill();

    this.ctx.strokeStyle = 'rgba(255, 200, 50, 0.5)';
    this.ctx.lineWidth = 2;
    for (var i = 0; i < 12; i++) {
        var angle = (i / 12) * Math.PI * 2;
        var innerR = 20;
        var outerR = 35;
        this.ctx.beginPath();
        this.ctx.moveTo(
            sunX + Math.cos(angle) * innerR,
            sunY + Math.sin(angle) * innerR
        );
        this.ctx.lineTo(
            sunX + Math.cos(angle) * outerR,
            sunY + Math.sin(angle) * outerR
        );
        this.ctx.stroke();
    }

    this.ctx.font = 'bold 12px "Microsoft YaHei"';
    this.ctx.fillStyle = '#ff8c00';
    this.ctx.textAlign = 'center';
    this.ctx.fillText('h=' + altitude.toFixed(1) + '°', sunX, sunY + 55);
};

SundialRenderer.prototype.drawDecorativePatterns = function(latitude) {
    this.ctx.save();
    this.ctx.translate(this.centerX, this.centerY);
    
    this.ctx.strokeStyle = 'rgba(212, 165, 116, 0.3)';
    this.ctx.lineWidth = 1;

    for (var i = 0; i < 8; i++) {
        var angle = (i / 8) * Math.PI * 2;
        this.ctx.beginPath();
        this.ctx.arc(
            Math.cos(angle) * this.radius * 0.7,
            Math.sin(angle) * this.radius * 0.7,
            10, 0, Math.PI * 2
        );
        this.ctx.stroke();
    }

    var latRad = Astronomy.degToRad(latitude);
    this.ctx.beginPath();
    this.ctx.moveTo(-this.radius * 0.8, 0);
    this.ctx.lineTo(this.radius * 0.8, 0);
    this.ctx.strokeStyle = 'rgba(255, 215, 0, 0.2)';
    this.ctx.lineWidth = 1;
    this.ctx.setLineDash([3, 3]);
    this.ctx.stroke();
    this.ctx.setLineDash([]);

    this.ctx.restore();
};

SundialRenderer.prototype.render = function(latitude, hour, solarTermIndex) {
    this.clear();
    this.drawBackground();
    this.drawBagua();
    this.drawEarthlyBranches();
    this.drawDecorativePatterns(latitude);
    this.drawCompass();
    this.drawHourMarks(latitude);
    this.drawSolarTermLines(latitude, solarTermIndex);
    
    var sunPos = Astronomy.calculateSunPosition(latitude, hour, solarTermIndex);
    var shadow = Astronomy.calculateShadowOnDial(
        latitude,
        this.gnomonLength,
        sunPos.altitude,
        sunPos.azimuth,
        sunPos.hourAngle
    );

    this.drawGnomon(latitude);
    this.drawShadow(shadow, latitude, hour);
    this.drawSun(sunPos.altitude, sunPos.azimuth, latitude, hour);

    return {
        sunPosition: sunPos,
        shadow: shadow
    };
};
