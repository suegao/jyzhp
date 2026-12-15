package com.jyzhp.namiya.ai;

import com.jyzhp.namiya.ai.AiReplyGenerator.AiReplyInput;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.stereotype.Component;

@Component
@ConditionalOnProperty(prefix = "app.ai", name = "mode", havingValue = "stub", matchIfMissing = true)
public class StubAiReplyGenerator implements AiReplyGenerator {

    @Override
    public String generate(AiReplyInput input) {
        if (input.listenOnly()) {
            return input.penName() + "，你好：\n\n"
                    + "谢谢你愿意把这些心事投进卷帘门。我认真地把你的信读了两遍，没有急着去想什么大道理，只是想安静地陪你坐一会儿。"
                    + "能撑到现在，你已经非常勇敢了。今晚不必急着变得更好，先让自己好好喘口气吧。\n\n"
                    + "这封回信来自杂货铺的自动回信，愿它能在夜里为你留一盏小灯。";
        }
        return switch (input.tagLabel()) {
            case "感情" -> input.penName() + "，你好：\n\n"
                    + "人与人之间的相遇与告别，像季节更替一样很难事事如愿。那些曾经真实存在过的温暖，并不会因为结局而失去意义。"
                    + "允许自己难过一阵子，不必急着把情绪整理好。等心里稍微松一点的时候，再决定下一步也不迟。\n\n"
                    + "这封回信来自杂货铺的自动回信。愿今晚的你，能被温柔地接住。";
            case "职场" -> input.penName() + "，你好：\n\n"
                    + "工作只是生活的一部分，绝不是衡量你全部价值的标尺。如果最近一直绷得很紧，试着在下班后把烦恼先留在门口，"
                    + "留一点纯粹属于自己的时间，去吹吹晚风，吃一顿热乎的晚饭。\n\n"
                    + "这封回信来自杂货铺的自动回信。你已经认真撑过很多天了，这一点值得被看见。";
            case "家庭" -> input.penName() + "，你好：\n\n"
                    + "最亲近的人之间，往往因为太在乎，反而容易用笨拙的方式彼此刺痛。你可以在心情平复的时候，慢慢表达自己的感受，"
                    + "也可以给自己留一点边界。照顾自己的情绪，并不等于不爱他们。\n\n"
                    + "这封回信来自杂货铺的自动回信。愿你在关系里，也能保留一块安稳的地方。";
            case "迷茫" -> input.penName() + "，你好：\n\n"
                    + "感到迷茫并不说明你走错了路，很多时候，那只是你在认真思考自己真正想要的人生。眼前像一张白纸，"
                    + "也意味着你仍然可以画上新的方向。不用一下子想清楚所有事，明天先迈出很小的一步就好。\n\n"
                    + "这封回信来自杂货铺的自动回信。愿你在不确定里，也能慢慢找到自己的节奏。";
            default -> input.penName() + "，你好：\n\n"
                    + "很高兴在夜里收到你的来信。能把藏在心底的话写成文字，本身就是一种很好的释放。"
                    + "你不需要把每一件事都解释清楚，也不必立刻找到答案。此刻愿意说出来，就已经很不容易了。\n\n"
                    + "这封回信来自杂货铺的自动回信。愿这封小小的回信，能为你带来一点点平静与暖意。";
        };
    }
}
