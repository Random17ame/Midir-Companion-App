"""The 0.3.15c backup interface was superseded in 0.3.16. Run its cumulative regression."""
from pathlib import Path
import runpy
runpy.run_path(str(Path(__file__).with_name('profile0316_portable_backup_browser_test.py')),run_name='__main__')
