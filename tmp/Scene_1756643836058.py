from manim import *

class ExplainerVideo(Scene):
    def construct(self):
        # Intro Text
        intro_text = Tex("Scene craft", font_size=72,)
        self.play(Write(intro_text))
        self.wait(2)
        self.play(FadeOut(intro_text))

        # Main Explanation
        explanation_text = Tex(
            "Create stunning animated explainer videos just by describing what you want.",
            font_size=36
        )
        design_text = Tex("Design scenes,", font_size=36, color=BLUE)
        arrange_text = Tex("arrange your story,", font_size=36, color=GREEN)
        voice_text = Tex("add voice,", font_size=36, color=YELLOW)
        export_text = Tex("and export in HD.", font_size=36, color=RED)

        explanation_text.to_edge(UP, buff=1)

        self.play(Write(explanation_text))
        self.wait(2)

        design_text.next_to(explanation_text, DOWN, aligned_edge=LEFT, buff=0.5)
        arrange_text.next_to(design_text, DOWN, aligned_edge=LEFT, buff=0.3)
        voice_text.next_to(arrange_text, DOWN, aligned_edge=LEFT, buff=0.3)
        export_text.next_to(voice_text, DOWN, aligned_edge=LEFT, buff=0.3)

        self.play(Write(design_text))
        self.wait(1)
        self.play(Write(arrange_text))
        self.wait(1)
        self.play(Write(voice_text))
        self.wait(1)
        self.play(Write(export_text))
        self.wait(2)

        # Example Scene Design - Placeholder using a simple rectangle
        rectangle = Rectangle(width=4, height=2, color=WHITE).to_edge(DOWN, buff=1)
        rectangle_label = Tex("Scene Example", font_size=24).move_to(rectangle.get_center())

        self.play(Create(rectangle), Write(rectangle_label))
        self.wait(2)

        # Fade out everything
        self.play(
            FadeOut(explanation_text),
            FadeOut(design_text),
            FadeOut(arrange_text),
            FadeOut(voice_text),
            FadeOut(export_text),
            FadeOut(rectangle),
            FadeOut(rectangle_label)
        )
        self.wait(1)
