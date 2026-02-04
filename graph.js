var filename = new Date().toLocaleDateString();
document.getElementById("filename").value = filename;

var maxLength = 0;

function clearTimeline() {
    if (document.getElementById("canvas") == null) { return; }
    node = document.getElementById("divTimeline");
    removed = document.getElementById("canvas");
    node.removeChild(removed);
}

//get now time String in hh:mm:ss
function getNowTimeString() {
    var time = new Date();
    var h = time.getHours() < 10 ? "0" + time.getHours() : time.getHours();
    var m = time.getMinutes() < 10 ? "0" + time.getMinutes() : time.getMinutes();
    var s = time.getSeconds() < 10 ? "0" + time.getSeconds() : time.getSeconds();
    return h + ":" + m + ":" + s;
}
function getMyTimeString(time) {
    var h = time.getHours() < 10 ? "0" + time.getHours() : time.getHours();
    var m = time.getMinutes() < 10 ? "0" + time.getMinutes() : time.getMinutes();
    var s = time.getSeconds() < 10 ? "0" + time.getSeconds() : time.getSeconds();
    return h + ":" + m + ":" + s;
}


function getCsvdata() {
    if (masterRunning) {
        if (!confirm('Are you sure? Stop timer and create data.')) return;
        ticker.stop();
        masterRunning = false;
        //stopAll();
        rstStpBtn.innerHTML = "Reset";
    }

    if (data.length == 0) {
        alert('There is no data!');
        return;
    }
    var head_line_1 = ",";
    var head_line_2 = "對象,";
    var content = [];
    var csvContent = '';
    //for (i = 0; i < constOBnum; i++)content[i] = (i + 1) + ",";//Serial number
    obNames.forEach(function (obn, i) { content[i] = obn + ","; });

    data.forEach(function (beData, ob) {
        var lgth = beData.length;
        if (lgth / 2 > maxLength) {
            maxLength = lgth / 2;
        }
        var tmpTime = new Date(startTime);
        for (i = 0; i < beData.length; i += 2) {
            content[ob] += beNames[beData[i][0]] + ",";
            tmpTime = new Date(startTime);
            tmpTime.setSeconds(tmpTime.getSeconds() + beData[i][1]);
            content[ob] += getMyTimeString(tmpTime) + ",";

            tmpTime = new Date(startTime);
            tmpTime.setSeconds(tmpTime.getSeconds() + beData[i + 1][1]);
            content[ob] += getMyTimeString(tmpTime) + ",";
        }
    });

    for (i = 0; i < maxLength; i++) {
        head_line_1 += "第" + (i + 1) + "次,,,";
        head_line_2 += "項目,";
        head_line_2 += "開始時間,";
        head_line_2 += "結束時間,";

    }

    csvContent = head_line_1 + "\n" + head_line_2 + "\n";
    for (i = 0; i < obNames.length; i++) {
        csvContent += content[i] + "\n";
    }

    filename = document.getElementById("filename").value + '.csv';
    download(csvContent, filename, 'text/csv;encoding:utf-8');

}

function download(content, fileName, mimeType) {
    var a = document.createElement('a');
    mimeType = mimeType || 'application/octet-stream';
    if (navigator.msSaveBlob) { // IE10
        navigator.msSaveBlob(new Blob(["\uFEFF" + content], {
            type: mimeType
        }), fileName);
    } else if (URL && 'download' in a) { //html5 A[download]
        a.href = URL.createObjectURL(new Blob(["\uFEFF" + content], {
            type: mimeType
        }));
        a.setAttribute('download', fileName);
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
    } else {
        location.href = 'data:application/octet-stream,' + encodeURIComponent(content); // only this mime type is supported
    }
}

function showResult() {
    if (masterRunning) {
        if (!confirm('Are you sure? Stop timer and create data.')) return;
        ticker.stop();
        masterRunning = false;
        stopAll();
    }
    else if (document.getElementById("canvas") != null) { if (!confirm('Create new timeline?')) return; }

    var dataNum = 0;
    data.forEach(ob => dataNum += ob.length);
    if (dataNum == 0) {
        alert('There is no data!');
        return;
    }
    if (!document.getElementById("canvasTimeline")) {
        createTimeline();
    }

    if (!document.getElementById("canvasFreqBarChart")) {
        createFreqBarChart();
    }
}
function createTimeline() {
    var labels = [];
    var canvas = document.createElement("canvas");
    var ctx = canvas.getContext("2d");
    ctx.font = '12px sans-serif';
    canvas.id = "canvasTimeline";
    document.getElementById("divTimeline").appendChild(canvas);

    var plotWidth; // this from lenght of time
    plotWidth = Math.ceil(ticks / 60) * 20; //20 pixel per min(60sec)

    beNames.forEach(ben => {
        var iconLength = ctx.measureText(":" + ben).width;
        if (iconLength + 5 + 16 > plotWidth) {
            plotWidth = iconLength + 5 + 16;
        }
    });
    var textLength = 0;
    obNames.forEach(function (obn) {
        labels.push(obn);
        var labelLength = ctx.measureText(obn).width;
        if (labelLength > textLength) {
            textLength = labelLength;
        }
    });

    var canvasWidth = plotWidth + textLength + 100;	// add room for totals and then some
    canvas.width = canvasWidth;

    // canvas height
    var topMargin = 45;
    var plotHeight = 80 * obNames.length;
    var iconHeight = 24;
    var canvasHeight = plotHeight + topMargin + 30 + iconHeight * beNames.length;	// add margin and space for ticks
    canvas.height = canvasHeight;

    var plotStart = textLength + 50; // where the plot starts (x), labels to the left

    //postion for labels
    var height = 50; // height of the horizontal bars
    var pos = [];
    for (var pp = 0; pp < obNames.length; pp++) {
        //var step = 20;
        pos.push(pp * plotHeight / data.length + height * 0.5 + topMargin);
    }

    // draw white background
    ctx.fillStyle = "white";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // axes
    ctx.fillStyle = "black"; // drawcolor back to black
    ctx.moveTo(plotStart, plotHeight + topMargin);
    ctx.lineTo(plotStart + plotWidth, plotHeight + topMargin);
    ctx.stroke();

    ctx.moveTo(plotStart, plotHeight + topMargin);
    ctx.lineTo(plotStart, topMargin);
    ctx.stroke();

    // Y-ticks and labels
    for (var ii = 0; ii < data.length; ii++) {
        ctx.font = '12px sans-serif';
        ctx.fillText(labels[ii], plotStart - (ctx.measureText(labels[ii]).width + 10), pos[ii] + height / 2 + 5);
        ctx.beginPath();
        ctx.lineWidth = 1;
        ctx.strokeStyle = "#000000";
        // Draw a tick mark 12px long (-6 to 6)
        ctx.moveTo(plotStart - 6, pos[ii] + height / 2);
        ctx.lineTo(plotStart + 6, pos[ii] + height / 2);
        ctx.stroke();
    }

    // axes labels
    ctx.font = '12px sans-serif';
    ctx.fillText('Objects', textLength, topMargin - 10);
    ctx.fillText(document.getElementById("MasterTime").innerHTML, plotStart + plotWidth + ctx.measureText("00").width, plotHeight + topMargin + 25);

    // X-ticks and labels
    ctx.fillText(getMyTimeString(startTime), plotStart - ctx.measureText("00:00:00").width, plotHeight + topMargin + 25);
    for (var ii = 0; ii <= plotWidth / 20; ii++) {//every 1 min, x-ticks mark
        ctx.beginPath(); //?
        ctx.lineWidth = 1;
        // Draw a tick mark 6px long (-3 to 3)
        ctx.setLineDash([]);
        ctx.strokeStyle = "#000000";
        ctx.moveTo(plotStart + 20 * ii, plotHeight + topMargin);
        ctx.lineTo(plotStart + 20 * ii, plotHeight + topMargin + 10);
        ctx.stroke();
        // Draw gridlines
        if (ii > 0 && ii % 5 == 0) {//every 5 min, solid gridlines
            ctx.beginPath();
            ctx.strokeStyle = "#8c8c8c";
            ctx.moveTo(plotStart + 20 * ii, plotHeight + topMargin - 2);
            ctx.lineTo(plotStart + 20 * ii, topMargin);
            ctx.stroke();
            ctx.font = '12px sans-serif';
            ctx.fillText(ii, plotStart + 20 * ii - 5, plotHeight + topMargin + 25);
        }
        else if (ii > 0) {//every 1 min, dashlines
            ctx.beginPath();
            ctx.setLineDash([2, 2]);
            ctx.strokeStyle = "#cccccc";
            ctx.moveTo(plotStart + 20 * ii, plotHeight + topMargin - 2);
            ctx.lineTo(plotStart + 20 * ii, topMargin);
            ctx.stroke();
        }
    }

    //barchart bar rect
    var start, len;
    data.forEach(function (bedt, i) {
        var secs = 0;
        for (j = 0; j < bedt.length; j += 2) {
            start = bedt[j][1];
            len = bedt[j + 1][1] - bedt[j][1];
            secs += len;
            ctx.fillStyle = timelineColors[bedt[j][0]];
            ctx.fillRect(plotStart + start / 3, pos[i], len / 3, height);
        }

        ctx.fillStyle = "black";
        ctx.textBaseline = "middle";
        ctx.fillText(secToTimeString(secs), plotStart + plotWidth + 5, pos[i] + height / 2);

    });

    //instra icon
    var iconX = plotStart + 5;
    var iconY = topMargin + plotHeight + 30;

    beNames.forEach(function (ben, i) {
        ctx.fillStyle = timelineColors[i];
        ctx.fillRect(iconX, iconY, 14, 14);
        ctx.fillStyle = "black";
        ctx.textBaseline = "middle";
        ctx.fillText(":" + ben, iconX += 16, iconY + 8);

        iconY += 8 + 16;
        iconX = plotStart + 5;
    });

    ctx.textBaseline = "alphabetic";

    //logo icon
    var imgObject = document.getElementById("logo");
    ctx.drawImage(imgObject, canvasWidth - 50, 0, 50, 18);


    //file name mark
    var filenametxt = document.getElementById("filename").value + "_timeline";
    ctx.fillStyle = "black";
    ctx.fillText(filenametxt, 0, 10);

    canvas.addEventListener('click', function () {
        window.open().document.write('<img style="max-width: 100%;" src="' + canvas.toDataURL() + '" />');
    }, false);

}
function createFreqBarChart() {
    var labels = [];
    var allNum = [];
    console.log(allNum);
    for (i = 0; i < obNames.length; i++) {
        allNum[i] = [];
        for (j = 0; j < beNames.length; j++) {
            allNum[i][j] = 0;
        }
    }

    var max = 0;
    for (i = 0; i < data.length; i++) {
        for (j = 0; j < data[i].length; j += 2) {
            allNum[i][data[i][j][0]]++;
        }
        if (data[i].length / 2 > max)
            max = data[i].length / 2 + 0.5;
    }

    var canvas = document.createElement("canvas");
    var ctx = canvas.getContext("2d");
    ctx.font = '12px sans-serif';
    canvas.id = "canvasFreqBarChart";
    document.getElementById("divFreqBarChart").appendChild(canvas);


    var plotWidth; // this from lenght of time
    plotWidth = max * 30; //20 pixel per min(60sec)


    beNames.forEach(ben => {
        var iconLength = ctx.measureText(":" + ben).width;
        if (iconLength + 5 + 16 > plotWidth) {
            plotWidth = iconLength + 5 + 16;
        }
    });

    var textLength = 0;
    obNames.forEach(function (obn) {
        labels.push(obn);
        var labelLength = ctx.measureText(obn).width;
        if (labelLength > textLength) {
            textLength = labelLength;
        }
    });

    var canvasWidth = plotWidth + textLength + 100;	// add room for totals and then some
    canvas.width = canvasWidth;

    // canvas height
    var topMargin = 45;
    var plotHeight = 80 * obNames.length;
    var iconHeight = 24;
    var canvasHeight = plotHeight + topMargin + 30 + iconHeight * beNames.length;	// add margin and space for ticks
    canvas.height = canvasHeight;

    var plotStart = textLength + 50; // where the plot starts (x), labels to the left

    //postion for labels
    var height = 50; // height of the horizontal bars
    var pos = [];
    for (var pp = 0; pp < obNames.length; pp++) {
        pos.push(pp * plotHeight / data.length + height * 0.5 + topMargin);
    }

    // draw white background
    ctx.fillStyle = "white";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // axes
    ctx.fillStyle = "black"; // drawcolor back to black
    ctx.moveTo(plotStart, plotHeight + topMargin);
    ctx.lineTo(plotStart + plotWidth, plotHeight + topMargin);
    ctx.stroke();

    ctx.moveTo(plotStart, plotHeight + topMargin);
    ctx.lineTo(plotStart, topMargin);
    ctx.stroke();

    // Y-ticks and labels
    for (var ii = 0; ii < data.length; ii++) {
        ctx.font = '12px sans-serif';
        ctx.fillText(labels[ii], plotStart - (ctx.measureText(labels[ii]).width + 10), pos[ii] + height / 2 + 5);
        ctx.beginPath();
        ctx.lineWidth = 1;
        ctx.strokeStyle = "#000000";
        // Draw a tick mark 12px long (-6 to 6)
        ctx.moveTo(plotStart - 6, pos[ii] + height / 2);
        ctx.lineTo(plotStart + 6, pos[ii] + height / 2);
        ctx.stroke();
    }

    // axes labels
    ctx.font = '12px sans-serif';
    ctx.fillText('Objects', textLength, topMargin - 10);
    ctx.fillText('Times', plotStart + plotWidth + ctx.measureText("00").width, plotHeight + topMargin + 25);

    // X-ticks and labels
    for (var ii = 0; ii <= plotWidth / 30; ii++) {//every 1 min, x-ticks mark
        ctx.beginPath();
        ctx.lineWidth = 1;
        // Draw a tick mark 6px long (-3 to 3)
        ctx.setLineDash([]);
        ctx.strokeStyle = "#000000";
        ctx.moveTo(plotStart + 30 * ii, plotHeight + topMargin);
        ctx.lineTo(plotStart + 30 * ii, plotHeight + topMargin + 10);
        ctx.stroke();
        // Draw gridlines

        ctx.beginPath();
        ctx.strokeStyle = "#8c8c8c";
        ctx.moveTo(plotStart + 30 * ii, plotHeight + topMargin - 2);
        ctx.lineTo(plotStart + 30 * ii, topMargin);
        ctx.stroke();
        ctx.font = '12px sans-serif';
        ctx.fillText(ii, plotStart + 30 * ii - 5, plotHeight + topMargin + 25);

    }

    //freqbarchart bar rect
    var start, len;
    allNum.forEach(function (ob, i) {
        start = 0;
        var total = 0;
        ob.forEach(function (be, j) {
            if (be != 0) {
                len = be * 30;
                ctx.fillStyle = timelineColors[j];
                ctx.fillRect(plotStart + start, pos[i], len, height);

                ctx.font = '12px sans-serif';
                ctx.fillStyle = "black";
                ctx.textBaseline = "middle";
                ctx.textAlign = "center";
                ctx.fillText(be, plotStart + start + len / 2, pos[i] + height / 2);
                start += len;
                total += be;
            }
        });
        ctx.textAlign = "start";
        ctx.fillText(total, plotStart + plotWidth + 5, pos[i] + height / 2);
    });
    ctx.textBaseline = "alphabetic";
    ctx.textAlign = "start";


    //instra icon
    var iconX = plotStart + 5;
    var iconY = topMargin + plotHeight + 30;

    beNames.forEach(function (ben, i) {
        ctx.fillStyle = timelineColors[i];
        ctx.fillRect(iconX, iconY, 14, 14);
        ctx.fillStyle = "black";
        ctx.textBaseline = "middle";
        ctx.fillText(":" + ben, iconX += 16, iconY + 8);

        iconY += 8 + 16;
        iconX = plotStart + 5;
    });

    ctx.textBaseline = "alphabetic";

    //logo icon
    var imgObject = document.getElementById("logo");
    ctx.drawImage(imgObject, canvasWidth - 50, 0, 50, 18);


    //file name mark
    var filenametxt = document.getElementById("filename").value + "_freqBarchart";
    ctx.fillStyle = "black";
    ctx.fillText(filenametxt, 0, 10);

    canvas.addEventListener('click', function () {
        window.open().document.write('<img style="max-width: 100%;" src="' + canvas.toDataURL() + '" />');
    }, false);

}
function saveTimeline() {
    if (masterRunning) {
        if (!confirm('Are you sure? Stop timer and create data.')) return;
        ticker.stop();
        stopAll();
    }
    // check if canvas exists and if not, create it
    if (data.length == 0) {
        alert('There is no data!');
        return;
    }
    if (!document.getElementById("canvasTimeline")) {
          createTimeline();
      }

      if (!document.getElementById("canvasFreqBarChart")) {
          createFreqBarChart();
      }

      var link_1 = document.createElement("a");
      link_1.setAttribute('download', document.getElementById("filename").value + "_timeline");
      link_1.href = document.getElementById("canvasTimeline").toDataURL("image/png");
      document.body.appendChild(link_1);
      link_1.click();
      link_1.remove();

}
function saveFreqBarchart() {
    if (masterRunning) {
        if (!confirm('Are you sure? Stop timer and create data.')) return;
        ticker.stop();
        stopAll();
    }
    // check if canvas exists and if not, create it
    if (data.length == 0) {
        alert('There is no data!');
        return;
    }

      if (!document.getElementById("canvasTimeline")) {
          createTimeline();
      }

      if (!document.getElementById("canvasFreqBarChart")) {
          createFreqBarChart();
      }

      var link_2 = document.createElement("a");
      link_2.setAttribute('download', document.getElementById("filename").value + "_freqBarChart");
      link_2.href = document.getElementById("canvasFreqBarChart").toDataURL("image/png");
      document.body.appendChild(link_2);
      link_2.click();
      link_2.remove();
}