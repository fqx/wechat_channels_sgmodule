# 微信视频号下载器 - Surge 模块

在微信 macOS 客户端视频号页面添加下载按钮，支持加密视频解密下载。

基于 [ltaoo/wx_channels_download](https://github.com/ltaoo/wx_channels_download) 移植。

## 安装

1. 下载本仓库或克隆到本地
2. 打开 Surge → 首页 → 模块 → 安装新模块
3. 选择 `wechat_channels.sgmodule` 文件
4. 确保 **MitM** 和 **脚本** 功能已启用

## 使用

1. 启动 Surge 并确认模块已启用
2. 打开微信 macOS 客户端 → 视频号
3. 播放视频，右下角会出现绿色下载按钮
4. 点击按钮即可下载视频

## 文件说明

| 文件 | 说明 |
|------|------|
| `wechat_channels.sgmodule` | Surge 模块配置 |
| `scripts/inject_html.js` | HTML 注入脚本 (下载 UI + ISAAC 解密) |
| `scripts/modify_js.js` | JS 修改脚本 (Hook API 函数获取视频数据) |
| `scripts/isaac.js` | ISAAC-64 算法参考实现 |

## 常见问题

### 点击下载提示"未检测到视频"

1. 尝试切换到其他视频再试
2. 完全退出微信后重新打开（JS 可能被缓存）

### MitM 域名

模块仅拦截以下域名：
- `channels.weixin.qq.com` - 视频号页面
- `res.wx.qq.com` - JS 资源文件

## 注意事项

- 仅支持 **macOS 版 Surge**
- 需要启用 MitM 并信任证书
- 仅供学习研究，请遵守相关法律法规

## 致谢

- 原项目: [ltaoo/wx_channels_download](https://github.com/ltaoo/wx_channels_download)
- 解密算法: [Hanson/WechatSphDecrypt](https://github.com/Hanson/WechatSphDecrypt)
