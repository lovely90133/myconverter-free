import React from 'react'

export function AdBanner({ adKey, height, width, className = "" }) {
    const adHtml = `
        <!DOCTYPE html>
        <html>
            <head>
                <style>
                    body { margin: 0; padding: 0; overflow: hidden; display: flex; align-items: center; justify-content: center; height: 100vh; background: transparent; }
                </style>
            </head>
            <body>
                <script type="text/javascript">
                    atOptions = {
                        'key' : '${adKey}',
                        'format' : 'iframe',
                        'height' : ${height},
                        'width' : ${width},
                        'params' : {}
                    };
                </script>
                <script type="text/javascript" src="https://www.highperformanceformat.com/${adKey}/invoke.js"></script>
            </body>
        </html>
    `

    return (
        <div
            className={`overflow-hidden bg-black/20 rounded-xl border border-white/5 ${className}`}
            style={{ width: `${width}px`, height: `${height}px` }}
        >
            <iframe
                title={`ad-${adKey}`}
                srcDoc={adHtml}
                width={width}
                height={height}
                frameBorder="0"
                scrolling="no"
                style={{ border: 'none', overflow: 'hidden' }}
            />
        </div>
    )
}
