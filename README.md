# 鯨河建站

给小店做微信小程序和官网：按每家店单独设计，连同店主自己用的后台；注册、审核、备案代办。由 agent 在"工作台"上为每家商户定制和长期运维。

**线上首页：https://des.jhjhwl.cn** —— 里面的五个演示小程序（咖啡、美甲、面馆、花店、烘焙）和两个演示官网（民宿、书店）都可以直接点开试。店铺、价格、活动均为演示数据。

## 仓库里有什么

| 路径 | 内容 |
|---|---|
| `site/` | 对外首页（Vite + React 19 + Motion），说明见 `site/README.md` |
| `site/src/minis/` | 演示小程序和预览弹窗 |
| `site/src/webs/` | 演示官网 |
| `design/` | 工作台各页面的设计稿（Claude Design 画布） |
| `direction/`、`docs/` | 设计方向板、调研文档、素材授权台账 |
| `CLAUDE.md` | 给 Claude（AI 编程助手）的项目说明和协作约定 |

## 本地运行

```bash
npm --prefix site install
npm --prefix site run dev      # 打开 http://127.0.0.1:5181
```

## 参与

欢迎提 Issue 和 Pull Request，做法见 [CONTRIBUTING.md](CONTRIBUTING.md)。所有改动通过 PR 合并进 `main`，由维护者审核。

## 许可

代码以 [MIT](LICENSE) 许可开源（例外见 [NOTICE](NOTICE)）。`site/public/media/` 下的照片和视频来自 Unsplash、Pexels、Mixkit，遵循各自的授权，不在 MIT 范围内；"鯨河建站"名称不随代码授权。
