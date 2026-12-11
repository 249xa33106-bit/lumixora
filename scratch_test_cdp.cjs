const http = require('http');

http.get('http://127.0.0.1:9222/json', res => {
  let data = '';
  res.on('data', c => data += c);
  res.on('end', async () => {
    const tabs = JSON.parse(data);
    const targetTab = tabs.find(t => t.url && t.url.includes('5175')) || tabs[0];
    console.log('Target tab:', targetTab?.url);
    if (!targetTab) return;
    
    const ws = new WebSocket(targetTab.webSocketDebuggerUrl);
    ws.onopen = () => {
      ws.send(JSON.stringify({ id: 1, method: 'Runtime.enable' }));
      ws.send(JSON.stringify({ id: 2, method: 'Log.enable' }));
      // Reload page to catch all console logs and errors from start
      ws.send(JSON.stringify({ id: 3, method: 'Page.reload' }));
    };
    ws.onmessage = (evt) => {
      const msg = JSON.parse(evt.data);
      if (msg.method === 'Runtime.consoleAPICalled') {
        console.log('PAGE CONSOLE:', msg.params?.type, msg.params?.args?.map(a => a.value || a.description).join(' '));
      } else if (msg.method === 'Runtime.exceptionThrown') {
        console.log('PAGE EXCEPTION:', msg.params?.exceptionDetails?.text, msg.params?.exceptionDetails?.exception?.description);
      }
    };
    await new Promise(r => setTimeout(r, 6000));
    ws.close();
    process.exit(0);
  });
});
