with open('src/pages/VideoPortal.jsx', 'r', encoding='utf-8') as f:
    src = f.read()

# Let's inspect where iframe is rendered in the activeVideo modal
old_iframe = '<iframe\n                src={getYouTubeEmbedUrl(activeVideo.video.url)}'
new_iframe = '<iframe\n                src={getYouTubeEmbedUrl(activeVideo.video.url, activeVideo.subject?.subjectCode || activeVideo.subject?.subjectName)}'

if old_iframe in src:
    src = src.replace(old_iframe, new_iframe)
    with open('src/pages/VideoPortal.jsx', 'w', encoding='utf-8') as f:
        f.write(src)
    print('Updated iframe call to pass subjectHint!')
else:
    print('iframe call not found directly, checking regex')
