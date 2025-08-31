from manim import *

class BinarySearch(Scene):
    def construct(self):
        array = [2, 5, 7, 8, 11, 12, 15, 18, 20, 23, 27, 29, 30]
        target = 12
        n = len(array)

        boxes = VGroup()
        for i, num in enumerate(array):
            box = Square(side_length=0.75)
            text = Tex(str(num))
            text.move_to(box.get_center())
            group = VGroup(box, text)
            boxes.add(group)

        boxes.arrange(RIGHT, buff=0.1)
        self.play(Create(boxes))

        indices = VGroup()
        for i in range(n):
            index_text = Tex(str(i), font_size=24)
            index_text.next_to(boxes[i], DOWN)
            indices.add(index_text)

        self.play(Create(indices))

        low = 0
        high = n - 1

        low_pointer = Arrow(start=boxes[low].get_edge(UP), end=boxes[low].get_edge(DOWN), color=GREEN, buff=0)
        low_label = Tex("low", color=GREEN, font_size=24)
        low_label.next_to(low_pointer, UP)

        high_pointer = Arrow(start=boxes[high].get_edge(UP), end=boxes[high].get_edge(DOWN), color=RED, buff=0)
        high_label = Tex("high", color=RED, font_size=24)
        high_label.next_to(high_pointer, UP)

        self.play(Create(low_pointer), Create(low_label), Create(high_pointer), Create(high_label))

        while low <= high:
            mid = (low + high) // 2
            mid_pointer = Arrow(start=boxes[mid].get_edge(UP), end=boxes[mid].get_edge(DOWN), color=BLUE, buff=0)
            mid_label = Tex("mid", color=BLUE, font_size=24)
            mid_label.next_to(mid_pointer, UP)
            self.play(Create(mid_pointer), Create(mid_label))

            if array[mid] == target:
                self.play(boxes[mid][0].animate.set_fill(color=YELLOW, opacity=0.5), run_time=0.5)
                self.wait(1)
                break
            elif array[mid] < target:
                self.play(
                    AnimationGroup(
                        boxes[low:mid+1].animate.set_opacity(0.2),
                        low_pointer.animate.move_to(boxes[mid+1].get_edge(UP), aligned_edge=DOWN),
                        low_label.animate.next_to(low_pointer, UP),
                        lag_ratio=0.1
                    )
                )
                low = mid + 1

            else:
                self.play(
                    AnimationGroup(
                        boxes[mid:high+1].animate.set_opacity(0.2),
                        high_pointer.animate.move_to(boxes[mid-1].get_edge(UP), aligned_edge=DOWN),
                        high_label.animate.next_to(high_pointer, UP),
                        lag_ratio=0.1
                    )
                )
                high = mid - 1
            self.play(FadeOut(mid_pointer), FadeOut(mid_label))
            self.wait(0.5)

        self.wait(2)
