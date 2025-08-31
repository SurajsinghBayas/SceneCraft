from manim import *

class OSImodel(Scene):
    def construct(self):
        layers = ["Application", "Presentation", "Session", "Transport", "Network", "Data Link", "Physical"]
        rects = []
        texts = []

        for i, layer in enumerate(layers):
            rect = Rectangle(width=2, height=0.6, color=BLUE, fill_opacity=0.5)
            text = Text(layer, font_size=24)
            text.move_to(rect.get_center())
            rects.append(rect)
            texts.append(text)

        group = VGroup(*rects).arrange(DOWN, buff=0.2)
        group_text = VGroup(*texts).arrange(DOWN, buff=0.2)

        self.play(
            LaggedStart(
                *[Create(rect) for rect in rects],
                *[Write(text) for text in texts],
                lag_ratio=0.5
            ),
            run_time=3
        )

        self.wait(2)

        labels = ["7. Application", "6. Presentation", "5. Session", "4. Transport", "3. Network", "2. Data Link", "1. Physical"]
        labels_text = []

        for i, label in enumerate(labels):
            text = Text(label, font_size=24)
            text.next_to(rects[i], LEFT, buff=0.25)
            labels_text.append(text)

        self.play(
            LaggedStart(*[Write(text) for text in labels_text], lag_ratio=0.5),
            run_time=2
        )

        self.wait(3)
