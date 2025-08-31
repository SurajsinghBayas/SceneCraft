from manim import *

class OSImodel(Scene):
    def construct(self):
        layers = ["Application", "Presentation", "Session", "Transport", "Network", "Data Link", "Physical"]
        rectangles = []
        labels = []
        colors = [BLUE, GREEN, RED, YELLOW, ORANGE, PURPLE, PINK]

        for i, layer in enumerate(layers):
            rect = Rectangle(width=2, height=0.75, color=colors[i % len(colors)])
            label = Text(layer, font_size=24)
            labels.append(label)
            rectangles.append(rect)

        group = VGroup(*rectangles).arrange(DOWN, buff=0.5)

        for i, rect in enumerate(rectangles):
            labels[i].next_to(rect, RIGHT, buff=0.25)

        self.play(
            LaggedStart(
                *[Create(rect) for rect in rectangles],
                *[Write(label) for label in labels],
                lag_ratio=0.5
            )
        )
        self.wait(2)

        self.play(group.animate.to_edge(LEFT, buff=1))
        labels_group = VGroup(*labels)
        self.play(labels_group.animate.to_edge(RIGHT, buff=1))

        self.wait(3)
