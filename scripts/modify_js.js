/*
 * Surge HTTP Response Script - 修改视频号 JS 文件
 * 拦截 res.wx.qq.com 上的 JS 文件，注入事件触发代码
 * 这是原项目的核心实现逻辑
 */

let body = $response.body;
const url = $request.url;

if (!body) {
    $done({});
}

// 跳过 wasm 相关文件
if (url.includes('wasm_video_decode')) {
    $done({});
}

let modified = false;

// 检查是否是 virtual_svg-icons-register 文件 (包含核心 API 函数)
if (url.includes('virtual_svg-icons-register')) {

    // 修改 finderGetCommentDetail - 获取视频详情
    const feedProfileReg = /async finderGetCommentDetail\((\w+)\)\{([\s\S]*?)\}async/;
    if (feedProfileReg.test(body)) {
        body = body.replace(feedProfileReg, `async finderGetCommentDetail($1){
      var result = await (async () => { $2 })();
      var feed = result.data.object;
      console.log("[WXV] FeedProfileLoaded", result.data);
      if(window.WXV_onFeed) window.WXV_onFeed(feed);
      return result;
    }async`);
        modified = true;
    }

    // 修改 finderPcFlow - 获取首页视频列表
    const pcFlowReg = /async finderPcFlow\((\w+)\)\{([\s\S]*?)\}async/;
    if (pcFlowReg.test(body)) {
        body = body.replace(pcFlowReg, `async finderPcFlow($1){
      var result = await (async () => { $2 })();
      var feeds = result.data.object;
      console.log("[WXV] PCFlowLoaded", feeds);
      if(window.WXV_onFeeds) window.WXV_onFeeds(feeds);
      return result;
    }async`);
        modified = true;
    }

    // 修改 finderGetRecommend - 获取推荐视频
    const recommendReg = /async finderGetRecommend\((\w+)\)\{([\s\S]*?)\}async/;
    if (recommendReg.test(body)) {
        body = body.replace(recommendReg, `async finderGetRecommend($1){
      var result = await (async () => { $2 })();
      var feeds = result.data.object;
      if(window.WXV_onFeeds) window.WXV_onFeeds(feeds);
      return result;
    }async`);
        modified = true;
    }

    // 修改 finderUserPage - 获取用户视频列表
    const userPageReg = /async finderUserPage\((\w+)\)\{([\s\S]*?)\}async/;
    if (userPageReg.test(body)) {
        body = body.replace(userPageReg, `async finderUserPage($1){
      var result = await (async () => { $2 })();
      var feeds = result.data.object;
      if(window.WXV_onFeeds) window.WXV_onFeeds(feeds);
      return result;
    }async`);
        modified = true;
    }
}

// 检查是否是 connect.publish 文件 (包含导航函数)
if (url.includes('connect.publish')) {

    // 修改 goToNextFlowFeed - 切换到下一个视频
    const nextFeedReg = /goToNextFlowFeed:(\w+)/;
    if (nextFeedReg.test(body)) {
        body = body.replace(nextFeedReg, `goToNextFlowFeed:async function(v){
      await $1(v);
      if(typeof yt !== 'undefined' && yt && yt.value && yt.value.feeds){
        var feed = yt.value.feeds[yt.value.currentFeedIndex];
        console.log("[WXV] NextFeed", feed);
        if(window.WXV_onFeed) window.WXV_onFeed(feed);
      }
    }`);
        modified = true;
    }

    // 修改 goToPrevFlowFeed - 切换到上一个视频
    const prevFeedReg = /goToPrevFlowFeed:(\w+)/;
    if (prevFeedReg.test(body)) {
        body = body.replace(prevFeedReg, `goToPrevFlowFeed:async function(v){
      await $1(v);
      if(typeof yt !== 'undefined' && yt && yt.value && yt.value.feeds){
        var feed = yt.value.feeds[yt.value.currentFeedIndex];
        console.log("[WXV] PrevFeed", feed);
        if(window.WXV_onFeed) window.WXV_onFeed(feed);
      }
    }`);
        modified = true;
    }
}

if (modified) {
    $done({ body: body });
} else {
    $done({});
}
