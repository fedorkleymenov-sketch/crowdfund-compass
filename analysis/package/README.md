# The Canvas documentation package (3.12.2026)

`Group11_Crowdfund_Compass.zip` (submitted on Canvas) was built from this repository with these scripts:

- `build_package.py`: copies the modules and rewrites notebooks 01–04 to the package layout. Paths become relative:
  `../data/raw/merged_v2`, `../data/processed`, `../output/models`, `../output/tables` and `../output/figures`.
- `make_nb05.py`: writes notebook 05 (app files, check against the live app, figures) and `main.ipynb`.
- `run_all.sh`: executes the notebooks with nbconvert.
- `cmp_nb.py`: compares the outputs of a re-run notebook with the original, cell by cell.

Result of the re-run on 3.12.2026 (full details in the package README):
- 01, 02 and 04 match the original runs cell for cell.
- In 03, only the all-years side check differs, in the third decimal.
- The app files rebuilt in 05 give the same chance as the live app for all 26,533 test campaigns of 2025.

The executed notebooks 05 and main are also in `notebooks/`. In the repository they expect the package layout.
