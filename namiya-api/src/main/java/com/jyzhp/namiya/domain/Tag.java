package com.jyzhp.namiya.domain;

public enum Tag {
    CONFUSED("迷茫"),
    RELATIONSHIP("感情"),
    CAREER("职场"),
    FAMILY("家庭"),
    JUST_TALK("只是想说说");

    private final String label;

    Tag(String label) {
        this.label = label;
    }

    public String getLabel() {
        return label;
    }
}
