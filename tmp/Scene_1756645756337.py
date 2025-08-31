from manim import *

class OSImodel(Scene):
    def construct(self):
        layers = ["Application", "Presentation", "Session", "Transport", "Network", "Data Link", "Physical"]
        rectangles = []
        texts = []

        for i, layer in enumerate(layers):
            rect = Rectangle(width=3, height=0.75, color=BLUE)
            text = Tex(layer, font_size=32)
            text.move_to(rect.get_center())
            rectangles.append(rect)
            texts.append(text)

        group = VGroup(*rectangles)
        group.arrange(DOWN)

        for i in range(len(rectangles)):
            self.play(Create(rectangles[i]))
            self.play(Write(texts[i]))
            self.wait(0.5)

        self.wait(2)

        self.play(*[FadeOut(obj) for obj in self.mobjects])
        self.wait(1)
