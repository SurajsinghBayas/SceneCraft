from manim import *

class BinarySearch(Scene):
    def construct(self):
        # Define the sorted list
        sorted_list = [2, 5, 7, 8, 11, 12, 15, 18, 20, 22, 25, 27, 29, 30, 33]
        target = 22
        n = len(sorted_list)

        # Create boxes for each element
        boxes = VGroup()
        for i, num in enumerate(sorted_list):
            box = Square(side_length=1)
            text = Text(str(num)).scale(0.7)
            group = VGroup(box, text).arrange(DOWN, buff=0)
            boxes.add(group)

        boxes.arrange(RIGHT, buff=0.2)
        boxes.to_edge(UP)

        # Create indices labels
        indices = VGroup()
        for i in range(n):
            index_label = Text(str(i), font_size=24)
            index_label.next_to(boxes[i], DOWN, buff=0.1)
            indices.add(index_label)

        self.play(Create(boxes), Create(indices))
        self.wait(1)

        # Create left, right, and mid pointers
        left_pointer = Triangle(color=GREEN, fill_opacity=1).scale(0.3)
        left_pointer.next_to(boxes[0], DOWN, buff=0.5)
        left_label = Text("Left", color=GREEN, font_size=24).next_to(left_pointer, DOWN)
        left_group = VGroup(left_pointer, left_label)

        right_pointer = Triangle(color=RED, fill_opacity=1).scale(0.3)
        right_pointer.next_to(boxes[n-1], DOWN, buff=0.5)
        right_label = Text("Right", color=RED, font_size=24).next_to(right_pointer, DOWN)
        right_group = VGroup(right_pointer, right_label)

        self.play(Create(left_group), Create(right_group))
        self.wait(1)

        low = 0
        high = n - 1
        found = False

        while low <= high and not found:
            mid = (low + high) // 2

            mid_pointer = Triangle(color=BLUE, fill_opacity=1).scale(0.3)
            mid_pointer.next_to(boxes[mid], DOWN, buff=0.5)
            mid_label = Text("Mid", color=BLUE, font_size=24).next_to(mid_pointer, DOWN)
            mid_group = VGroup(mid_pointer, mid_label)

            self.play(Create(mid_group))
            self.wait(1)

            if sorted_list[mid] == target:
                found = True
                self.play(boxes[mid][0].animate.set_fill(color=YELLOW, fill_opacity=0.7))
                self.wait(2)

            elif sorted_list[mid] < target:
                self.play(
                    Transform(left_pointer, Triangle(color=GREEN, fill_opacity=1).scale(0.3).next_to(boxes[mid+1], DOWN, buff=0.5)),
                    Transform(left_label, Text("Left", color=GREEN, font_size=24).next_to(Triangle(color=GREEN, fill_opacity=1).scale(0.3).next_to(boxes[mid+1], DOWN, buff=0.5), DOWN)),
                    FadeOut(mid_group)
                )
                low = mid + 1
                self.wait(1)

            else:
                self.play(
                    Transform(right_pointer, Triangle(color=RED, fill_opacity=1).scale(0.3).next_to(boxes[mid-1], DOWN, buff=0.5)),
                    Transform(right_label, Text("Right", color=RED, font_size=24).next_to(Triangle(color=RED, fill_opacity=1).scale(0.3).next_to(boxes[mid-1], DOWN, buff=0.5), DOWN)),
                    FadeOut(mid_group)
                )
                high = mid - 1
                self.wait(1)
        
        if not found:
            not_found_text = Text("Target not found!", color=RED).to_edge(DOWN)
            self.play(Write(not_found_text))
            self.wait(2)
        else:
            found_text = Text("Target found!", color=GREEN).to_edge(DOWN)
            self.play(Write(found_text))
            self.wait(2)

        self.wait(2)
