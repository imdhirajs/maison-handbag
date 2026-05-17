const express = require('express');
const path    = require('path');
const fs      = require('fs');

const app  = express();
const PORT = 3001;
const ROOT = __dirname;

// /public is the web root — style.css, index.html resolve correctly
app.use(express.static(path.join(ROOT, 'public')));

// Images and video live at project root, served as /filename
app.use(express.static(ROOT));

// Stream video with range-request support (required for scroll-scrubbing)
app.get('/bag-story-final.mp4', (req, res) => {
  const filePath = path.join(ROOT, 'bag-story-final.mp4');
  const stat = fs.statSync(filePath);
  const fileSize = stat.size;
  const range = req.headers.range;

  if (range) {
    const parts     = range.replace(/bytes=/, '').split('-');
    const start     = parseInt(parts[0], 10);
    const end       = parts[1] ? parseInt(parts[1], 10) : fileSize - 1;
    const chunkSize = end - start + 1;
    const file      = fs.createReadStream(filePath, { start, end });
    res.writeHead(206, {
      'Content-Range':  `bytes ${start}-${end}/${fileSize}`,
      'Accept-Ranges':  'bytes',
      'Content-Length': chunkSize,
      'Content-Type':   'video/mp4',
    });
    file.pipe(res);
  } else {
    res.writeHead(200, {
      'Content-Length': fileSize,
      'Content-Type':   'video/mp4',
    });
    fs.createReadStream(filePath).pipe(res);
  }
});

app.listen(PORT, () => {
  console.log(`\n  Luxury Handbag site → http://localhost:${PORT}\n`);
});
