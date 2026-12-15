# 异常与日志

适用于异常设计、空指针防护、事务回滚、日志输出和分层异常处理。

## 异常处理

| 编号 | 等级 | 规则 |
|---|---|---|
| EXC-01 | 强制 | 对可通过预检查规避的 `RuntimeException`，优先修复条件，不用 `catch` 掩盖，例如先判空再访问；无法预检查的外部数据解析除外。 |
| EXC-02 | 强制 | 异常不用于正常流程控制或条件控制。 |
| EXC-03 | 强制 | 不对大段代码统一 `try-catch`；区分稳定代码和非稳定代码，并按异常类型处理。 |
| EXC-04 | 强制 | 捕获异常必须处理或向上抛出，不能捕获后静默丢弃；最外层业务把异常转化为用户可理解的信息。 |
| EXC-05 | 强制 | 事务代码中捕获异常后若需回滚，必须显式回滚或正确标记回滚，不能吞掉异常继续提交。 |
| EXC-06 | 强制 | 流、连接等资源必须关闭；JDK 7+ 优先 try-with-resources。 |
| EXC-07 | 强制 | `finally` 中不 `return`，避免覆盖 `try` 中的返回或异常。 |
| EXC-08 | 强制 | 捕获异常类型必须与实际抛出类型完全匹配或是其父类，避免过宽或过窄。 |
| EXC-09 | 推荐 | 方法可能返回 null 时在注释中说明；调用方仍要做空指针防护，因为 RPC、序列化和运行时异常都可能返回 null。 |
| EXC-10 | 推荐 | 重点检查自动拆箱、数据库查询结果、集合元素、远程调用、Session 数据和级联调用导致的 NPE。 |
| EXC-11 | 推荐 | 区分 checked/unchecked 异常；不直接抛出 `RuntimeException`、`Exception` 或 `Throwable`，使用有业务含义的异常类型。 |
| EXC-12 | 参考 | 对外 HTTP/API 使用错误码；应用内部优先异常；跨应用 RPC 优先 `Result` 封装成功标记、错误码和简短错误信息。 |
| EXC-13 | 参考 | 遵循 DRY，抽取重复的参数校验、异常转换和资源处理逻辑。 |

NPE 高风险点：

- 基本类型返回值自动拆箱：`return nullableInteger;`。
- 数据库查询结果为 null。
- 集合非空但其中的元素为 null。
- RPC 返回对象未判空。
- Session/上下文数据缺失。
- `obj.getA().getB().getC()` 级联调用。

## 日志规约

| 编号 | 等级 | 规则 |
|---|---|---|
| LOG-01 | 强制 | 应用只依赖 SLF4J API，不直接调用 Log4j、Logback 等具体实现。 |
| LOG-02 | 强制 | 日志文件至少保存 15 天；按项目合规和审计要求可进一步延长。 |
| LOG-03 | 强制 | 扩展日志命名为 `appName_logType_logName.log`，类型可使用 `stats`、`desc`、`monitor`、`visit` 等，并分类存放。 |
| LOG-04 | 强制 | trace/debug/info 使用占位符或级别判断，避免字符串拼接和无效 `toString()`。 |
| LOG-05 | 强制 | 避免重复打印，检查日志配置的 `additivity` 和 appender 继承关系。 |
| LOG-06 | 强制 | 异常日志同时包含案发现场信息和异常堆栈；不处理时通过 `throws` 向上传递。 |
| LOG-07 | 推荐 | 生产环境关闭 debug，谨慎输出 info；高频循环、批量任务和逐条请求不输出 info，改为汇总、采样或 debug；warn 观察日志要控制量并及时清理。 |
| LOG-08 | 参考 | 用户输入参数错误可用 warn；error 只记录系统逻辑错误和重要异常。 |

推荐写法：

```java
private static final Logger logger = LoggerFactory.getLogger(OrderService.class);

logger.debug("Processing order, id={}, userId={}", orderId, userId);
logger.error("Create order failed, orderId={}, userId={}", orderId, userId, e);
```

不推荐：

```java
logger.debug("Processing order, id=" + orderId + ", userId=" + userId);
logger.error("Create order failed: " + e.getMessage());
```

## 分层异常处理

| 编号 | 等级 | 规则 |
|---|---|---|
| LAY-EXC-01 | 参考 | DAO 层将底层异常转换为 `DAOException` 并向上抛；同机部署时由 Manager/Service 统一记录，避免重复日志。 |
| LAY-EXC-02 | 参考 | Service 层必须记录错误日志并尽量携带参数现场；独立部署的 Manager 层与 Service 一致。 |
| LAY-EXC-03 | 参考 | Web 层不再继续上抛无法处理的异常，转为友好错误页或统一错误响应。 |
| LAY-EXC-04 | 参考 | 开放接口层把异常转换为错误码和错误信息返回。 |
