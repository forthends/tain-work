# 技术架构

> 最后更新：YYYY-MM-DD
> 稳定性：stable（项目级，架构变更时更新）

## 技术栈
- 前端：[Framework] + [Language]
- 后端：[Framework] + [Language]
- 数据库：[Database] + [ORM]
- 缓存：[Redis / etc.]
- 消息队列：[Kafka / RabbitMQ / etc.]

## 服务架构
- [Service A]：[职责描述]（repos/<service-a>/）
- [Service B]：[职责描述]（repos/<service-b>/）

## 服务间通信
- 同步：REST / gRPC / GraphQL
- 异步：消息队列 / Event Bus
- 认证：JWT / OAuth2 / API Key

## 部署架构
- 环境：dev / staging / production
- CI/CD：[GitHub Actions / GitLab CI / etc.]
- 监控：[Prometheus / Datadog / etc.]

## 关键约束
- [列出项目级架构约束]
