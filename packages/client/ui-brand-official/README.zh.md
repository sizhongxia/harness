---
description: "官方客户端构建的侧栏品牌填充。"
kind: "package-reference"
---

# @deepseek-ai/dsh-client-ui-brand-official

[English](README.md) | 中文

当客户端构建选择 `official` 配置时，用产品的字标与拉丁字名填充侧栏品牌槽位。

## 它做什么

插件注册两个填充：`sidebar.brand.mark` 渲染字标，`sidebar.brand.name` 渲染 `AI-APS` 字名。两者都来自 [`@deepseek-ai/dsh-client-ui-primitives`](../ui-primitives/README.zh.md)，因此品牌是随周围字体与墨色变化的实时文本，而非预先烘焙的轮廓路径。

本地构建让槽位保持 fallback，它会从 locale 席位读取同一套本地化产品名。

## 安装

随产品提供的 Web 与 Desktop 组合已挂载本插件，无需额外安装；其他构建配置沿用各自的品牌。

## 行为

| 表面 | 填充 |
|---|---|
| `sidebar.brand.mark` | 由槽位 owner 决定尺寸的字标 |
| `sidebar.brand.name` | 不含字标的拉丁字名 |

两组注册走同一条具备声明感知的 `ctx.slots.inject()` 链：无论本插件在声明者之前还是之后激活都能工作，声明消失时一同撤回，HMR 期间不会留下残缺的品牌混合。

空白会话的 hero 不在这里填充——`conversation.hero.brand.mark` 保持其声明方 fallback，留给产品构建占用。

## 相关

- [客户端 UI 会话](../ui-conversation/README.zh.md) 持有 hero 槽位。
- [客户端 UI 侧栏](../ui-sidebar/README.zh.md) 持有侧栏槽位。
- 浏览器半部是 [`src/client/index.ts`](src/client/index.ts)；node 半部是空的 Loader 席位。
