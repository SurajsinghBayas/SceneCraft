from manim import *

class BubbleSort(Scene):
    def construct(self):
        arr = [5, 3, 8, 4, 2]
        n = len(arr)
        rects = []
        texts = []

        for i in range(n):
            rect = Rectangle(width=1, height=arr[i], color=BLUE, fill_opacity=0.7)
            text = Tex(str(arr[i]), color=WHITE, font_size=36)
            text.move_to(rect.get_center())
            rects.append(rect)
            texts.append(text)

        group = VGroup(*rects).arrange(RIGHT, buff=0.2)
        texts_group = VGroup(*texts)

        self.play(Create(group), Write(texts_group))
        self.wait(1)

        for i in range(n):
            for j in range(0, n - i - 1):
                self.play(group[j].animate.set_color(YELLOW),
                          group[j+1].animate.set_color(YELLOW))
                self.wait(0.5)

                if arr[j] > arr[j+1]:
                    temp = arr[j]
                    arr[j] = arr[j+1]
                    arr[j+1] = temp

                    self.play(
                        group[j].animate.shift(DOWN*0.5),
                        group[j+1].animate.shift(UP*0.5),
                        texts[j].animate.shift(DOWN*0.5),
                        texts[j+1].animate.shift(UP*0.5)
                    )

                    group[j], group[j+1] = group[j+1], group[j]
                    texts[j], texts[j+1] = texts[j+1], texts[j]
                    group.generate_target()
                    group.target = VGroup(*group).arrange(RIGHT, buff=0.2)
                    self.play(MoveToTarget(group),
                              group[j].animate.shift(UP*0.5),
                              group[j+1].animate.shift(DOWN*0.5),
                              texts[j].animate.shift(UP*0.5),
                              texts[j+1].animate.shift(DOWN*0.5)
                              )
                    texts_group = VGroup(*texts)
                    texts[j].move_to(group[j].get_center())
                    texts[j+1].move_to(group[j+1].get_center())
                    self.wait(0.5)

                self.play(group[j].animate.set_color(BLUE),
                          group[j+1].animate.set_color(BLUE))
                self.wait(0.5)

            self.play(group[n-i-1].animate.set_color(GREEN))
            self.wait(0.2)

        self.wait(2)
