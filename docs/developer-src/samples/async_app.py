import asyncio
import exo


async def main():
    c = await asyncio.to_thread(exo.connect, "com.example.async", app_name="Async tool")
    ready = await asyncio.to_thread(exo.ensure_ready, c)
    print("ready" if ready else ready.message)
    c.close()

asyncio.run(main())
