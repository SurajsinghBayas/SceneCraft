from manim import *

class OSImodel(Scene):
    def construct(self):
        layers = ["Application", "Presentation", "Session", "Transport", "Network", "Data Link", "Physical"]
        rects = []
        texts = []

        for i, layer in enumerate(layers):
            rect = Rectangle(width=2, height=0.75)
            text = Text(layer, font_size=24)
            text.move_to(rect.get_center())
            rects.append(rect)
            texts.append(text)

        group = VGroup(*rects).arrange(DOWN, buff=0)
        text_group = VGroup(*texts).arrange(DOWN, buff=0)

        if group.width > config.frame_width - 0.8 or group.height > config.frame_height - 0.8:
            group.scale_to_fit_width(config.frame_width - 0.8)
            text_group.scale_to_fit_width(config.frame_width - 0.8)

        group.move_to(ORIGIN)
        text_group.move_to(ORIGIN)

        self.play(
            LaggedStart(
                *[Create(rect) for rect in rects],
                *[Write(text) for text in texts],
                lag_ratio=0.2
            )
        )
        self.wait(1)

        arrow_up = Arrow(start=DOWN * 2.5, end=UP * 2.5, buff=0)
        arrow_down = Arrow(start=UP * 2.5, end=DOWN * 2.5, buff=0)

        VGroup(arrow_up, arrow_down).arrange(RIGHT, buff=2).move_to(RIGHT * 4)

        self.play(Create(arrow_up), Create(arrow_down))
        self.wait(1)
