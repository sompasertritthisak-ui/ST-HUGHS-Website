#!/bin/zsh
# Upload the encoded films to the R2 bucket the Worker streams from (key video/<file>).
#   zsh scripts/videos/upload.sh <out-dir-from-encode.py>
set -e
dir=$1
cd "${0:A:h}/../.."
for f in "$dir"/*.mp4; do
  npx wrangler r2 object put "shv-media/video/${f:t}" --file "$f" --content-type video/mp4 \
    --cache-control "public, max-age=31536000, immutable" --remote
done
