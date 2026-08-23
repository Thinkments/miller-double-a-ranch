import https from 'https';

function fetchPage(url) {
  return new Promise((resolve) => {
    https.get(url, { headers: { 'User-Agent': 'Mozilla/5.0' } }, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => resolve(data));
    });
  });
}

async function run() {
  const urls = [
    'https://www.millerdoublearanch.com',
    'https://www.millerdoublearanch.com/intro-video',
    'https://www.millerdoublearanch.com/about-us'
  ];

  for (const u of urls) {
    console.log(`\n=== CHECKING ${u} ===`);
    const html = await fetchPage(u);
    
    // Look for video blocks, iframes, data-url, etc.
    const iframes = html.match(/<iframe[\s\S]*?<\/iframe>/gi) || [];
    console.log(`Found ${iframes.length} iframes:`, iframes);

    const videoBlocks = html.match(/data-block-type="32"[\s\S]*?<\/div>/gi) || [];
    console.log(`Video blocks (type 32):`, videoBlocks.slice(0, 3));

    const vimeoMatches = html.match(/https?:\/\/[^\s"'<>]*(?:vimeo|youtube|player|embed)[^\s"'<>]*/gi) || [];
    console.log(`Vimeo/YouTube URLs:`, [...new Set(vimeoMatches)]);
  }
}

run();
