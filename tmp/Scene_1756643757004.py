from manim import *

class SceneCraft(Scene):
    def construct(self):
        # Title
        title = Tex("Scene Craft", font_size=72, weight=BOLD)
        self.play(Write(title))
        self.wait(2)
        self.play(FadeOut(title))
        self.wait(0.5)

        # Main text
        text1 = Tex("Create stunning animated explainer videos", font_size=36)
        text2 = Tex("just by describing what you want.", font_size=36)
        text3 = Tex("Design scenes, arrange your story,", font_size=36)
        text4 = Tex("add voice, and export in HD.", font_size=36)

        texts = VGroup(text1, text2, text3, text4).arrange(DOWN, aligned_edge=LEFT, buff=0.5)

        self.play(Write(texts))
        self.wait(5)

        self.play(FadeOut(texts))
        self.wait(1)
