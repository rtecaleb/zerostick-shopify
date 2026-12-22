import exo
from red_finder import GCVWorker            # your worker, unchanged

# Your program already owns the capture card: call process() 60 times a second
# with a blank frame, and take the picture from your own code.
stats = exo.run_gcv(GCVWorker, app_id="com.example.redfinder",
                    frames=exo.no_capture(fps=60), max_frames=120)
print(stats.summary())
