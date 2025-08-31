from manim import *

class BubbleSort(Scene):
    def construct(self):
        arr = [5, 3, 8, 4, 2]
        n = len(arr)
        rects = []
        labels = []

        for i in range(n):
            rect = Rectangle(width=1, height=arr[i], color=BLUE, fill_opacity=0.7)
            label = Tex(str(arr[i]), font_size=36)
            label.move_to(rect.get_center())
            rects.append(rect)
            labels.append(label)

        group = VGroup(*rects).arrange(RIGHT, buff=0.5)
        group.move_to(ORIGIN)

        for i in range(n):
            labels[i].move_to(rects[i].get_center())

        self.play(Create(group))
        self.play(*[FadeIn(label) for label in labels])
        self.wait(1)

        for i in range(n):
            for j in range(0, n-i-1):
                self.play(rects[j].animate.set_color(YELLOW), rects[j+1].animate.set_color(YELLOW))
                self.wait(0.5)

                if arr[j] > arr[j+1]:
                    self.play(Indicate(labels[j]), Indicate(labels[j+1]))

                    temp_rect = rects[j].copy()
                    temp_label = labels[j].copy()

                    self.play(
                        rects[j].animate.move_to(rects[j+1].get_center()),
                        rects[j+1].animate.move_to(temp_rect.get_center()),
                        labels[j].animate.move_to(rects[j+1].get_center()),
                        labels[j+1].animate.move_to(temp_rect.get_center())
                    )

                    rects[j], rects[j+1] = rects[j+1], rects[j]
                    labels[j], labels[j+1] = labels[j+1], labels[j]

                    arr[j], arr[j+1] = arr[j+1], arr[j]
                
                self.play(rects[j].animate.set_color(BLUE), rects[j+1].animate.set_color(BLUE))
                self.wait(0.5)

            self.play(rects[n-i-1].animate.set_color(GREEN))
            self.wait(0.5)

        self.play(*[rect.animate.set_color(GREEN) for rect in rects])
        self.wait(2)
