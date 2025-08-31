from manim import *

class BinarySearch(Scene):
    def construct(self):
        arr = [2, 5, 7, 8, 11, 12, 15, 18, 20, 22, 25, 27, 29, 30]
        target = 12
        n = len(arr)

        boxes = VGroup()
        texts = VGroup()
        for i, num in enumerate(arr):
            box = Square(side_length=0.7).move_to(i * RIGHT)
            text = Tex(str(num)).move_to(box.get_center())
            boxes.add(box)
            texts.add(text)

        self.play(Create(boxes), Create(texts))

        low = 0
        high = n - 1

        low_pointer = Arrow(start=LEFT * 2 + DOWN, end=boxes[0].get_center() + DOWN, buff=0).set_color(GREEN)
        low_text = Tex("Low").next_to(low_pointer, LEFT)

        high_pointer = Arrow(start=RIGHT * 2 + (n - 1) * RIGHT + DOWN, end=boxes[n - 1].get_center() + DOWN, buff=0).set_color(RED)
        high_text = Tex("High").next_to(high_pointer, RIGHT)

        self.play(Create(low_pointer), Create(low_text), Create(high_pointer), Create(high_text))

        while low <= high:
            mid = (low + high) // 2
            mid_pointer = Arrow(start=DOWN * 2, end=boxes[mid].get_center() + DOWN, buff=0).set_color(YELLOW)
            mid_text = Tex("Mid").next_to(mid_pointer, DOWN)

            self.play(Create(mid_pointer), Create(mid_text))

            if arr[mid] == target:
                self.play(boxes[mid].animate.set_fill(color=GREEN, opacity=0.5),
                          texts[mid].animate.set_color(WHITE))
                self.wait(1)
                self.play(FadeOut(low_pointer), FadeOut(low_text), FadeOut(high_pointer), FadeOut(high_text), FadeOut(mid_pointer), FadeOut(mid_text))
                found_text = Tex(f"Found {target} at index {mid}").move_to(DOWN * 2)
                self.play(Write(found_text))
                self.wait(2)
                break
            elif arr[mid] < target:
                self.play(boxes[mid].animate.set_fill(color=RED, opacity=0.5))
                self.play(Transform(low_pointer, Arrow(start=LEFT * 2 + DOWN, end=boxes[mid + 1].get_center() + DOWN, buff=0).set_color(GREEN)),
                        Transform(low_text, Tex("Low").next_to(Arrow(start=LEFT * 2 + DOWN, end=boxes[mid + 1].get_center() + DOWN, buff=0).set_color(GREEN), LEFT)))
                low = mid + 1
            else:
                self.play(boxes[mid].animate.set_fill(color=RED, opacity=0.5))
                self.play(Transform(high_pointer, Arrow(start=RIGHT * 2 + (high * RIGHT).x() + DOWN, end=boxes[mid - 1].get_center() + DOWN, buff=0).set_color(RED)),
                         Transform(high_text, Tex("High").next_to(Arrow(start=RIGHT * 2 + (high * RIGHT).x() + DOWN, end=boxes[mid - 1].get_center() + DOWN, buff=0).set_color(RED), RIGHT)))
                high = mid - 1

            self.wait(1)
            self.play(FadeOut(mid_pointer), FadeOut(mid_text), boxes[mid].animate.set_fill(color=BLACK, opacity=0))

        if low > high:
            self.play(FadeOut(low_pointer), FadeOut(low_text), FadeOut(high_pointer), FadeOut(high_text))
            not_found_text = Tex(f"{target} not found").move_to(DOWN * 2)
            self.play(Write(not_found_text))
            self.wait(2)
