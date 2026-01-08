/*
 * Surge HTTP Response Script - 微信视频号下载
 * v2.0 - 使用回调接收 JS 修改脚本传递的视频数据
 */

let body = $response.body;

// 只处理 HTML 响应
if (!body || (!body.includes("</head>") && !body.includes("</html>"))) {
  $done({});
}

const injectedScript = `<script>
(function() {
  'use strict';
  console.log('[WXV] Script injected v2.0');
  
  // 全局存储
  window.__wxv_profile = null;
  window.__wxv_feeds = [];
  
  // 格式化 feed 数据
  function formatFeed(feed) {
    if (!feed || !feed.objectDesc) return null;
    var type = feed.objectDesc.mediaType;
    if (type === 9 || !feed.objectDesc.media || !feed.objectDesc.media[0]) return null;
    var media = feed.objectDesc.media[0];
    if (type === 4) {
      return {
        type: "video",
        id: feed.id,
        title: feed.objectDesc.description || "视频",
        url: media.url + (media.urlToken || ""),
        key: media.decodeKey,
        coverUrl: media.coverUrl,
        spec: media.spec || []
      };
    }
    return null;
  }
  
  // 注册回调函数 - 由 modify_js.js 调用
  window.WXV_onFeed = function(feed) {
    console.log('[WXV] onFeed called:', feed);
    var profile = formatFeed(feed);
    if (profile) {
      window.__wxv_profile = profile;
      console.log('[WXV] Profile set:', profile.title, profile.url ? profile.url.substring(0, 80) : 'no url');
    }
  };
  
  window.WXV_onFeeds = function(feeds) {
    console.log('[WXV] onFeeds called:', feeds ? feeds.length : 0);
    if (feeds && feeds.length > 0) {
      window.__wxv_feeds = feeds;
      // 默认使用第一个视频
      window.WXV_onFeed(feeds[0]);
    }
  };
  
  // ISAAC-64 解密
  function createDecryptor(key) {
    var ctx = { randCnt: 255n, seed: new BigUint64Array(256), mm: new BigUint64Array(256), aa: 0n, bb: 0n, cc: 0n };
    function mix(a) {
      a[0]=(a[0]-a[4])&0xFFFFFFFFFFFFFFFFn;a[5]=(a[5]^(a[7]>>9n))&0xFFFFFFFFFFFFFFFFn;a[7]=(a[7]+a[0])&0xFFFFFFFFFFFFFFFFn;
      a[1]=(a[1]-a[5])&0xFFFFFFFFFFFFFFFFn;a[6]=(a[6]^(a[0]<<9n))&0xFFFFFFFFFFFFFFFFn;a[0]=(a[0]+a[1])&0xFFFFFFFFFFFFFFFFn;
      a[2]=(a[2]-a[6])&0xFFFFFFFFFFFFFFFFn;a[7]=(a[7]^(a[1]>>23n))&0xFFFFFFFFFFFFFFFFn;a[1]=(a[1]+a[2])&0xFFFFFFFFFFFFFFFFn;
      a[3]=(a[3]-a[7])&0xFFFFFFFFFFFFFFFFn;a[0]=(a[0]^(a[2]<<15n))&0xFFFFFFFFFFFFFFFFn;a[2]=(a[2]+a[3])&0xFFFFFFFFFFFFFFFFn;
      a[4]=(a[4]-a[0])&0xFFFFFFFFFFFFFFFFn;a[1]=(a[1]^(a[3]>>14n))&0xFFFFFFFFFFFFFFFFn;a[3]=(a[3]+a[4])&0xFFFFFFFFFFFFFFFFn;
      a[5]=(a[5]-a[1])&0xFFFFFFFFFFFFFFFFn;a[2]=(a[2]^(a[4]<<20n))&0xFFFFFFFFFFFFFFFFn;a[4]=(a[4]+a[5])&0xFFFFFFFFFFFFFFFFn;
      a[6]=(a[6]-a[2])&0xFFFFFFFFFFFFFFFFn;a[3]=(a[3]^(a[5]>>17n))&0xFFFFFFFFFFFFFFFFn;a[5]=(a[5]+a[6])&0xFFFFFFFFFFFFFFFFn;
      a[7]=(a[7]-a[3])&0xFFFFFFFFFFFFFFFFn;a[4]=(a[4]^(a[6]<<14n))&0xFFFFFFFFFFFFFFFFn;a[6]=(a[6]+a[7])&0xFFFFFFFFFFFFFFFFn;
    }
    function isAAC64() {
      ctx.cc++;ctx.bb=(ctx.bb+ctx.cc)&0xFFFFFFFFFFFFFFFFn;
      for(var i=0;i<256;i++){
        var x=ctx.mm[i];
        switch(i%4){case 0:ctx.aa=~(ctx.aa^(ctx.aa<<21n))&0xFFFFFFFFFFFFFFFFn;break;case 1:ctx.aa=(ctx.aa^(ctx.aa>>5n))&0xFFFFFFFFFFFFFFFFn;break;case 2:ctx.aa=(ctx.aa^(ctx.aa<<12n))&0xFFFFFFFFFFFFFFFFn;break;case 3:ctx.aa=(ctx.aa^(ctx.aa>>33n))&0xFFFFFFFFFFFFFFFFn;break;}
        ctx.aa=(ctx.aa+ctx.mm[(i+128)%256])&0xFFFFFFFFFFFFFFFFn;
        var y=(ctx.mm[Number((x>>3n)%256n)]+ctx.aa+ctx.bb)&0xFFFFFFFFFFFFFFFFn;
        ctx.mm[i]=y;ctx.bb=(ctx.mm[Number((y>>11n)%256n)]+x)&0xFFFFFFFFFFFFFFFFn;ctx.seed[i]=ctx.bb;
      }
    }
    var g=0x9e3779b97f4a7c13n,arr=new BigUint64Array(8);for(var i=0;i<8;i++)arr[i]=g;
    ctx.seed[0]=key;for(var i=1;i<256;i++)ctx.seed[i]=0n;
    for(var i=0;i<4;i++)mix(arr);
    for(var i=0;i<256;i+=8){for(var j=0;j<8;j++)arr[j]=(arr[j]+ctx.seed[i+j])&0xFFFFFFFFFFFFFFFFn;mix(arr);for(var j=0;j<8;j++)ctx.mm[i+j]=arr[j];}
    for(var i=0;i<256;i+=8){for(var j=0;j<8;j++)arr[j]=(arr[j]+ctx.mm[i+j])&0xFFFFFFFFFFFFFFFFn;mix(arr);for(var j=0;j<8;j++)ctx.mm[i+j]=arr[j];}
    isAAC64();
    return {next:function(){var r=ctx.seed[Number(ctx.randCnt)];if(ctx.randCnt===0n){isAAC64();ctx.randCnt=255n;}else{ctx.randCnt--;}return r;}};
  }
  
  function decryptVideo(data, key) {
    try {
      var dec = createDecryptor(BigInt(key));
      var result = new Uint8Array(data), encLen = Math.min(data.length, 131072);
      for (var i = 0; i < encLen; i += 8) {
        var rand = dec.next();
        for (var j = 0; j < 8 && i+j < encLen; j++) result[i+j] ^= Number((rand >> BigInt((7-j)*8)) & 0xFFn);
      }
      return result;
    } catch (e) { console.error('[WXV] Decrypt error:', e); return data; }
  }
  
  function toast(msg, persistent) {
    var d = document.createElement('div');
    d.className = 'wxv-toast';
    d.style.cssText = 'position:fixed;top:50%;left:50%;transform:translate(-50%,-50%);background:rgba(0,0,0,0.85);color:#fff;padding:16px 32px;border-radius:12px;z-index:999999;font-size:14px;white-space:pre-line;text-align:center;max-width:80%;';
    d.textContent = msg;
    document.body.appendChild(d);
    if (!persistent) setTimeout(function() { d.remove(); }, 2500);
    return { update: function(m) { d.textContent = m; }, hide: function() { d.remove(); } };
  }
  
  function saveFile(blob, name) {
    var a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; a.click();
    setTimeout(function() { URL.revokeObjectURL(a.href); }, 100);
  }
  
  async function doDownload() {
    var p = window.__wxv_profile;
    if (!p || !p.url) { 
      toast('未检测到视频\\n\\n请尝试：\\n1. 切换到其他视频再试\\n2. 完全退出微信后重新打开'); 
      console.log('[WXV] No profile, current:', window.__wxv_profile);
      return; 
    }
    
    var loading = toast('正在下载: ' + p.title + '\\n请稍候...', true);
    console.log('[WXV] Downloading:', p.url);
    
    try {
      var resp = await fetch(p.url);
      if (!resp.ok) throw new Error('HTTP ' + resp.status);
      
      loading.update('正在下载: ' + p.title + '\\n读取数据中...');
      var buf = new Uint8Array(await resp.arrayBuffer());
      
      if (p.key) { 
        loading.update('正在解密: ' + p.title);
        console.log('[WXV] Decrypting with key:', p.key); 
        buf = decryptVideo(buf, p.key); 
      }
      
      var name = (p.title || Date.now()).toString().replace(/[\\\\/:*?\"<>|\\n\\r]/g, '_').substring(0, 80) + '.mp4';
      saveFile(new Blob([buf], {type: 'video/mp4'}), name);
      loading.hide();
      toast('下载完成!');
    } catch (e) { 
      loading.hide();
      console.error('[WXV] Error:', e); 
      toast('下载失败: ' + e.message); 
    }
  }
  
  function insertBtn() {
    if (document.getElementById('wxv_dl_btn')) return;
    var btn = document.createElement('div');
    btn.id = 'wxv_dl_btn';
    btn.innerHTML = '<svg viewBox="0 0 1024 1024" width="24" height="24" fill="#fff"><path d="M213 853h598v-85H213m598-384H640V128H384v256H213l299 299 299-299z"/></svg>';
    btn.title = '下载视频';
    btn.style.cssText = 'position:fixed;right:24px;bottom:100px;z-index:2147483647;width:52px;height:52px;background:linear-gradient(135deg,#07C160,#06AD56);border-radius:50%;display:flex;align-items:center;justify-content:center;cursor:pointer;box-shadow:0 4px 16px rgba(7,193,96,0.4);transition:transform 0.2s;';
    btn.onmouseenter = function() { this.style.transform = 'scale(1.1)'; };
    btn.onmouseleave = function() { this.style.transform = 'scale(1)'; };
    btn.onclick = doDownload;
    document.body.appendChild(btn);
    console.log('[WXV] Button inserted');
  }
  
  // 插入按钮
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function() { setTimeout(insertBtn, 500); });
  } else {
    setTimeout(insertBtn, 500);
  }
  
  console.log('[WXV] Ready - waiting for WXV_onFeed callback');
})();
</script>`;

// 注入脚本
if (body.includes('</head>')) {
  body = body.replace('</head>', injectedScript + '</head>');
} else if (body.includes('</body>')) {
  body = body.replace('</body>', injectedScript + '</body>');
}

$done({ body: body });
