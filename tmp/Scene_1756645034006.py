from manim import *

class FeaturesText(Scene):
    def construct(self):
        title = Tex("Features", font_size=72)
        self.play(Write(title))
        self.wait(2)

        feature1 = Tex("High Quality Rendering", font_size=48)
        feature2 = Tex("Extensive Documentation", font_size=48)
        feature3 = Tex("Customizable Animations", font_size=48)
        feature4 = Tex("Python-based Scripting", font_size=48)

        features = VGroup(feature1, feature2, feature3, feature4).arrange(DOWN, aligned_edge=LEFT, buff=0.5)
        features.next_to(title, DOWN, buff=1)
        features.to_edge(LEFT)

        self.play(LaggedStart(FadeIn(feature1), FadeIn(feature2), FadeIn(feature3), FadeIn(feature4), lag_ratio=0.5))
        self.wait(3)

        self.play(FadeOut(title), FadeOut(features))
        self.wait(1)
