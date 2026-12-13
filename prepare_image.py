from PIL import Image
import os

source = Image.open('miss/noob.png').convert('RGB')
result = Image.new('RGBA', source.size)
src = source.load()
dst = result.load()
ink = (117, 48, 75)
width, height = source.size
for y in range(height):
    for x in range(width):
        r, g, b = src[x, y]
        luminance = (r + g + b) // 3
        alpha = 0 if luminance < 22 else min(255, int(((luminance - 22) / 233) ** 0.72 * 235))
        dst[x, y] = (*ink, alpha)

result.save('miss/noob-matched.png', optimize=True)
print('created', result.size, 'bytes', os.path.getsize('miss/noob-matched.png'))
