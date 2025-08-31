from manim import *

class ExplainerVideo(Scene):
    def construct(self):
        title = Tex("Explainer Videos", font_size=72)
        self.play(Write(title))
        self.wait(2)

        definition = Tex("A short video that explains a concept.", font_size=48)
        definition.next_to(title, DOWN, buff=1)
        self.play(Write(definition))
        self.wait(3)

        examples_text = Tex("Examples:", font_size=60)
        examples_text.next_to(definition, DOWN, buff=1)
        self.play(Write(examples_text))
        self.wait(1)

        example1 = Tex("Product Demos", font_size=48)
        example2 = Tex("How-To Guides", font_size=48)
        example3 = Tex("Educational Content", font_size=48)

        examples = VGroup(example1, example2, example3).arrange(DOWN, aligned_edge=LEFT, buff=0.5)
        examples.next_to(examples_text, DOWN, buff=0.75)

        self.play(Write(example1))
        self.wait(1)
        self.play(Write(example2))
        self.wait(1)
        self.play(Write(example3))
        self.wait(2)

        importance_text = Tex("Why are they effective?", font_size=60)
        importance_text.next_to(examples, DOWN, buff=1)
        self.play(Write(importance_text))
        self.wait(1)

        visuals = Tex("Visuals are engaging.", font_size=48)
        concise = Tex("Concise and to the point.", font_size=48)
        accessibility = Tex("Easily accessible online.", font_size=48)

        reasons = VGroup(visuals, concise, accessibility).arrange(DOWN, aligned_edge=LEFT, buff=0.5)
        reasons.next_to(importance_text, DOWN, buff=0.75)

        self.play(Write(visuals))
        self.wait(1)
        self.play(Write(concise))
        self.wait(1)
        self.play(Write(accessibility))
        self.wait(2)

        self.play(
            FadeOut(title, definition, examples_text, examples, importance_text, reasons)
        )
        self.wait(1)
