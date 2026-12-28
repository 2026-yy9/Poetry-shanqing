# 山青水秀

山青水秀古诗词网：白昼青山云海、扁平插画、暖沙浅青底色。

纯静态站点（HTML / CSS / JavaScript，无构建步骤），可直接上传 GitHub 并用 GitHub Pages 发布。

## 目录结构

```
├── index.html      首页（轮播、搜索、今日一诗、视频、留言板）
├── tangshi.html    唐诗列表
├── songci.html     宋词列表
├── yuanqu.html     元曲列表
├── shiren.html     诗人列表 / 诗人详情（?name=李白）
├── poem.html       诗词详情二级页（?id=jingyesi，含评论区）
├── login.html      登录
├── register.html   注册
├── css/style.css   全部样式
├── js/data.js      诗词与诗人数据（18 首 / 10 位诗人）
├── js/app.js       轮播、搜索、评论、登录注册逻辑
├── images/         轮播图（SVG）
└── videos/hero.mp4 首页视频（自行放入，见 videos/README.txt）
```

## 功能

- 首页头部轮播图：自动播放、左右切换、指示点、触摸滑动
- 搜索：按诗题、诗人、诗句搜索
- 二级页：诗词详情（全文、赏析、诗人简介、上一篇/下一篇）
- 评论区：详情页评论 + 首页留言板，保存在浏览器 localStorage（本地演示）
- 注册 / 登录：localStorage 模拟账号，登录后导航栏显示用户名（本地演示，请勿用真实密码）
- 响应式布局，手机可用；图片为本地 SVG，无外链，离线可用

## 部署到 GitHub Pages

1. 在 GitHub 新建仓库，把本文件夹内所有文件上传（保持目录结构）。
2. 仓库 Settings → Pages → Source 选择 `Deploy from a branch`，分支选 `main`、目录选 `/ (root)`。
3. 保存后等待一两分钟，访问 `https://<你的用户名>.github.io/<仓库名>/`。

## 本地预览

直接双击 `index.html`，或在本目录运行 `python3 -m http.server 8000` 后打开 http://localhost:8000 。

## 许可证 / License

本项目采用 [MIT License](LICENSE) 开源，版权所有 © 2026 MineHex。
