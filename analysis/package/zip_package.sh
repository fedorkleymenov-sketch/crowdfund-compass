#!/bin/bash
# zip the package without the data (download link in data/raw/SOURCES.md)
set -e
cd /home/claude/package
find Group11_Crowdfund_Compass \( -name "__pycache__" -o -name ".ipynb_checkpoints" \) -prune -exec rm -rf {} +
rm -f /home/claude/out/Group11_Crowdfund_Compass.zip
zip -qr /home/claude/out/Group11_Crowdfund_Compass.zip Group11_Crowdfund_Compass -x "Group11_Crowdfund_Compass/data/raw/merged_v2/*" "Group11_Crowdfund_Compass/data/processed/features.parquet"
mkdir -p tmpz/Group11_Crowdfund_Compass/data/raw/merged_v2
echo "Put the 13 parquet files here (download link in ../SOURCES.md)." > tmpz/Group11_Crowdfund_Compass/data/raw/merged_v2/PUT_THE_DATA_HERE.txt
(cd tmpz && zip -qr /home/claude/out/Group11_Crowdfund_Compass.zip Group11_Crowdfund_Compass) && rm -rf tmpz
ls -la /home/claude/out/Group11_Crowdfund_Compass.zip; unzip -l /home/claude/out/Group11_Crowdfund_Compass.zip | tail -1
