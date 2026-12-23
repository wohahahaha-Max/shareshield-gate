# ShareShield Gate — Open Agentic Web Challenge

选题（2026-12-23 三家 AI 共识 + 空星拍板）：ShareShield 升级为"发出去之前的智能体安检口"。
一句话：Nothing leaves your browser unchecked.
截止：2027-01-12 00:00 北京时间（建议 1/9 前提交）。一等奖 $5,000。已报名（个人）。
不做：全网爬虫（CORS/法律/零上传卖点全冲突）。巡检想法保留为"拖入自己网站文件本地扫描"（有余力再做）。

## 架构
- 本地代码：截图 OCR（复用 ShareShield，Tesseract.js CDN 加载、图片不上传）+ 模式检测 + 打码 + 复检。
- Agent 网络（site/shareshield_gate.network.json）：Gatekeeper（编排/确认）/ Policy（按受众定策略）/
  Verifier（残留拦截）/ Remediation（密钥吊销轮换）。像素与明文绝不进 LLM，只给类型/数量/占位符。
- 合规文件：site/agent-manifest.json、site/links.json、site/site-actions.js（只回脱敏元数据）。
- Runtime：官方 nsdeploy 参考实现，待审计后 vendoring，见 site/runtime/README.md。
- 跨站 demo（计划）：虚构客服工单小站经访客同意调用本网络，工单文字先脱敏再提交。

## 诚实口径
自动召回 85/90（94.4%）、精确率 94.4%、含地址 85%（合成集）。不宣称完全离线（OCR 引擎走 CDN）。
既有项目实质更新：新 agent 网络 + 策略/复检/跨站调用，提交时说明改动。

## 排期
- 12/28 前：合规空壳上线跑通（manifest/network/runtime/无 key mock 演示）← 本目录为本地空壳，待选发布位置
- 1/3 前：跨站调用 demo + 真实截图检测接入
- 1/6：冻结功能，录 <2 分钟英文视频（AI 配音+录屏）
- 1/9 前：Devpost 提交（截止 1/12 00:00 北京）

## 待空星确认
发布位置：新 GitHub 仓库+Pages / kongxing.cv 子路径 / 其他。确认前不发布、不改公开 shareshield 仓库、不提交 Devpost。
