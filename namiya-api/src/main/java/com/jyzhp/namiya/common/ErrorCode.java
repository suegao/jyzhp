package com.jyzhp.namiya.common;

public enum ErrorCode {
    VALIDATION_FAILED(400, "请检查填写的内容"),
    AUTH_EMAIL_EXISTS(409, "这个邮箱已经注册过了"),
    AUTH_INVALID_CREDENTIALS(401, "邮箱或密码不正确"),
    AUTH_UNAUTHORIZED(401, "请先登录后再继续"),
    AUTH_REFRESH_INVALID(401, "登录状态已失效，请重新登录"),
    AUTH_REFRESH_REUSED(401, "登录状态异常，请重新登录"),
    LETTER_NOT_FOUND(404, "没有找到这封信"),
    LETTER_FORBIDDEN(403, "这封信属于别人，不能查看"),
    LETTER_NOT_WAITING(409, "这封信已经不需要回信了"),
    LETTER_ALREADY_REPLIED(409, "这封信刚刚已经有人回复了"),
    NO_LETTER_AVAILABLE(404, "收信筐里暂时没有等待回信的来信"),
    CLAIM_EXPIRED(409, "这封信的领取时间已过，请重新抽取"),
    CLAIM_INVALID(409, "领取凭证无效，请重新抽取"),
    THANKS_ALREADY_EXISTS(409, "这封信已经留下过感谢卡"),
    CRISIS_SUPPORT_REQUIRED(422, "此刻你一定承受着很沉重的痛苦，请先让专业的人陪你一会儿"),
    RATE_LIMITED(429, "慢一点，让信件也歇一歇吧"),
    CONFLICT(409, "状态已经变化，请刷新后再试"),
    FORBIDDEN(403, "没有权限执行这个操作"),
    INTERNAL_ERROR(500, "杂货铺暂时有点忙，请稍后再试");

    private final int httpStatus;
    private final String message;

    ErrorCode(int httpStatus, String message) {
        this.httpStatus = httpStatus;
        this.message = message;
    }

    public int getHttpStatus() {
        return httpStatus;
    }

    public String getMessage() {
        return message;
    }
}
