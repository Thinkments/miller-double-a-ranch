import https from 'https';
import fs from 'fs';
import path from 'path';

function fetchUrl(url) {
  return new Promise((resolve, reject) => {
    const parsed = new URL(url);
    const options = {
      hostname: parsed.hostname,
      path: parsed.pathname + parsed.search,
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
        'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,*/*;q=0.8',
        'Accept-Language': 'en-US,en;q=0.5'
      }
    };

    https.get(options, (res) => {
      if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) {
        const redirectUrl = res.headers.location.startsWith('http') ? res.headers.location : `https://${parsed.hostname}${res.headers.location}`;
        return fetchUrl(redirectUrl).then(resolve).catch(reject);
      }
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => resolve({ data, statusCode: res.statusCode }));
    }).on('error', reject);
  });
}

function downloadFile(url, dest) {
  return new Promise((resolve, reject) => {
    const parsed = new URL(url);
    const options = {
      hostname: parsed.hostname,
      path: parsed.pathname + parsed.search,
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'
      }
    };

    https.get(options, (res) => {
      if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) {
        return downloadFile(res.headers.location, dest).then(resolve).catch(reject);
      }
      if (res.statusCode !== 200) {
        return reject(new Error(`Failed to download ${url} with status ${res.statusCode}`));
      }
      const file = fs.createWriteStream(dest);
      res.pipe(file);
      file.on('finish', () => {
        file.close();
        resolve();
      });
    }).on('error', (err) => {
      fs.unlink(dest, () => {});
      reject(err);
    });
  });
}

async function run() {
  const discoveredPages = [
    'https://www.millerdoublearanch.com',
    'https://www.millerdoublearanch.com/about-us',
    'https://www.millerdoublearanch.com/hunting-experiences',
    'https://www.millerdoublearanch.com/gallery',
    'https://www.millerdoublearanch.com/contact-us',
    'https://www.millerdoublearanch.com/our-lodge',
    'https://www.millerdoublearanch.com/attractions',
    'https://www.millerdoublearanch.com/vacation-folder',
    'https://www.millerdoublearanch.com/intro-video',
    'https://www.millerdoublearanch.com/about-us/game-management'
  ];

  const allImages = new Set();
  const allVideos = new Set();

  for (const pageUrl of discoveredPages) {
    try {
      console.log(`Scanning ${pageUrl}...`);
      const { data: html } = await fetchUrl(pageUrl);

      // Extract Squarespace image URLs
      const sqspMatches = html.match(/https:\/\/(?:images|static1)\.squarespace-cdn\.com\/content\/v1\/[^\s"'<>\)]+/gi) || [];
      for (const m of sqspMatches) {
        const clean = m.split('?')[0].replace(/\\/g, '');
        allImages.add(clean);
      }

      // Extract Videos (Vimeo, YouTube, MP4)
      const vidRegex = /https:\/\/(?:www\.)?(?:vimeo\.com|player\.vimeo\.com\/video|youtube\.com|youtu\.be)[^\s"'<>&]+/gi;
      const vidMatches = html.match(vidRegex) || [];
      for (const m of vidMatches) {
        allVideos.add(m);
      }

      const mp4Regex = /https:\/\/[^\s"'<>]+\.mp4/gi;
      const mp4Matches = html.match(mp4Regex) || [];
      for (const m of mp4Matches) {
        allVideos.add(m);
      }
    } catch (err) {
      console.warn(`Error on ${pageUrl}:`, err.message);
    }
  }

  const imagesArr = Array.from(allImages);
  const videosArr = Array.from(allVideos);

  console.log(`\nFound ${imagesArr.length} images and ${videosArr.length} videos.`);
  console.log('Videos:', videosArr);

  // Create public/assets/gallery directory
  const galleryDir = path.join(process.cwd(), 'public', 'assets', 'ranch');
  if (!fs.existsSync(galleryDir)) {
    fs.mkdirSync(galleryDir, { recursive: true });
  }

  const downloadedAssets = [];
  let index = 0;

  for (const imgUrl of imagesArr) {
    if (imgUrl.endsWith('.ico') || imgUrl.endsWith('.js') || imgUrl.endsWith('.css')) continue;

    const ext = path.extname(imgUrl.split('?')[0]) || '.jpg';
    const filename = `ranch-photo-${String(index + 1).padStart(2, '0')}${ext}`;
    const dest = path.join(galleryDir, filename);

    try {
      console.log(`Downloading [${index + 1}/${imagesArr.length}] ${imgUrl} -> ${filename}...`);
      // Use 1500w format parameter for high resolution from Squarespace CDN
      const highResUrl = imgUrl.includes('squarespace-cdn.com') ? `${imgUrl}?format=1500w` : imgUrl;
      await downloadFile(highResUrl, dest);
      downloadedAssets.push({
        originalUrl: imgUrl,
        localPath: `/assets/ranch/${filename}`,
        filename
      });
      index++;
    } catch (err) {
      console.warn(`Failed to download ${imgUrl}:`, err.message);
    }
  }

  // Also download the official Logo
  const logoUrl = 'https://images.squarespace-cdn.com/content/v1/607f1c55ce97fa19f91b4f2e/01f4693d-ad09-464d-bab8-3d9ebaf91d36/Logo.png';
  try {
    await downloadFile(`${logoUrl}?format=1500w`, path.join(process.cwd(), 'public', 'assets', 'logo.png'));
    console.log('Successfully downloaded official Logo.png');
  } catch (e) {
    console.warn('Logo download error:', e.message);
  }

  fs.writeFileSync('downloaded_media.json', JSON.stringify({
    videos: videosArr,
    images: downloadedAssets
  }, null, 2));

  console.log(`\nSuccessfully downloaded ${downloadedAssets.length} authentic ranch photos to /public/assets/ranch/!`);
}

run();
