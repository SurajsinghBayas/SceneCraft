from manim import *

class BinarySearch(Scene):
    def construct(self):
        # Define the sorted array
        arr = [2, 5, 7, 8, 11, 12]
        n = len(arr)
        target = 11

        # Create boxes for each element
        boxes = VGroup()
        for i in range(n):
            box = Square(side_length=1)
            label = Text(str(arr[i]), font_size=36)
            label.move_to(box.get_center())
            group = VGroup(box, label)
            boxes.add(group)

        boxes.arrange(RIGHT, buff=0.5)
        boxes.move_to(ORIGIN)

        # Add index labels
        index_labels = VGroup()
        for i in range(n):
            index_label = Text(str(i), font_size=24)
            index_label.next_to(boxes[i], DOWN)
            index_labels.add(index_label)

        self.play(Create(boxes), Create(index_labels))
        self.wait(1)

        # Binary Search Algorithm
        left = 0
        right = n - 1
        mid = 0

        while left <= right:
            mid = (left + right) // 2

            # Highlight the current mid box
            highlight_rect = SurroundingRectangle(boxes[mid], color=YELLOW, buff=0.1)
            self.play(Create(highlight_rect))
            self.wait(0.5)

            if arr[mid] == target:
                # Target found
                found_text = Text("Target Found!", color=GREEN, font_size=36)
                found_text.to_edge(UP)
                self.play(
                    highlight_rect.animate.set_color(GREEN),
                    Write(found_text)
                )
                self.wait(2)
                self.play(FadeOut(highlight_rect), FadeOut(found_text))
                break
            elif arr[mid] < target:
                # Target is in the right half
                self.play(highlight_rect.animate.set_color(RED))
                self.wait(0.5)
                self.play(FadeOut(highlight_rect))

                left = mid + 1
                left_brace = Brace(VGroup(*boxes[left:]), DOWN, buff=0.1)
                left_brace_text = left_brace.get_text("Search Here", font_size=24)
                self.play(Create(left_brace), Write(left_brace_text))
                self.wait(1)
                self.play(FadeOut(left_brace), FadeOut(left_brace_text))
            else:
                # Target is in the left half
                self.play(highlight_rect.animate.set_color(RED))
                self.wait(0.5)
                self.play(FadeOut(highlight_rect))

                right = mid - 1
                right_brace = Brace(VGroup(*boxes[:right+1]), DOWN, buff=0.1)
                right_brace_text = right_brace.get_text("Search Here", font_size=24)
                self.play(Create(right_brace), Write(right_brace_text))
                self.wait(1)
                self.play(FadeOut(right_brace), FadeOut(right_brace_text))

            self.wait(1)

        if left > right:
            # Target not found
            not_found_text = Text("Target Not Found!", color=RED, font_size=36)
            not_found_text.to_edge(UP)
            self.play(Write(not_found_text))
            self.wait(2)
            self.play(FadeOut(not_found_text))

        self.wait(1)
