"""Uploads the Quad Up website to quadup.bytebee.tech over encrypted FTP.

It asks for the FTP username and password, uses them once and saves neither.
It only writes inside the quadup folder and never deletes anything.
"""
import getpass, os, socket, subprocess, sys, time

HERE = os.path.dirname(os.path.abspath(__file__))
SITE = os.path.join(HERE, "Website quadup.bytebee.tech", "site")
BACKUP = os.path.join(HERE, "Website backup")
SERVER = "ftp.bytebee.tech"
CERT_NAME = "files.hstgr.io"  # Hostinger's certificate covers *.hstgr.io
FOLDERS = ["quadup/", "public_html/quadup/",
           "domains/bytebee.tech/public_html/quadup/",
           "domains/quadup.bytebee.tech/public_html/"]
TEST = os.environ.get("QUADUP_TEST")  # host:port of a pretend server


def main():
    if TEST:
        base, opts = f"ftp://{TEST}/", []
    else:
        ip = socket.gethostbyname(SERVER)
        base = f"ftp://{CERT_NAME}/"
        opts = ["--ssl-reqd", "--resolve", f"{CERT_NAME}:21:{ip}"]
    print("Quad Up website upload")
    user = os.environ.get("QUADUP_FTP_USER") or input("FTP username: ").strip()
    password = os.environ.get("QUADUP_FTP_PASSWORD") or getpass.getpass(
        "FTP password (stays hidden while you type): ")
    esc = lambda s: s.replace("\\", "\\\\").replace('"', '\\"')
    login = f'user = "{esc(user)}:{esc(password)}"\n'.encode()

    def ftp(path, *extra):
        # The login goes through stdin, so it never shows in the process list.
        return subprocess.run(
            ["curl", "-q", "-sS", "--connect-timeout", "15", "-m", "90", "-K", "-",
             *opts, *extra, base + path], input=login, capture_output=True)

    def names(path):
        r = ftp(path, "-l")
        if r.returncode == 67:
            sys.exit("The server refused that username or password. Nothing was uploaded.")
        if r.returncode in (9, 19, 78):
            return None
        if r.returncode:
            sys.exit("Could not connect: " + r.stderr.decode(errors="replace").strip())
        return {n.strip().split("/")[-1] for n in r.stdout.decode(errors="replace").splitlines()} - {".", "..", ""}

    root = names("") or set()
    found = [f for f in FOLDERS if f.split("/")[0] in root and names(f) is not None]
    if not found and "default.php" in root and not any(n.startswith("wp-") for n in root):
        found = [""]  # this login opens the quadup folder itself
    if len(found) > 1:
        waiting = [f for f in found if "default.php" in (names(f) or ())]
        found = waiting if len(waiting) == 1 else found
    if len(found) != 1:
        print("Folders this login can see:", ", ".join(sorted(root)) or "(empty)")
        sys.exit("I could not tell which folder is quadup's, so nothing was uploaded.")
    target = found[0]
    there = names(target) or set()
    if any(n.startswith("wp-") for n in there):
        sys.exit("That folder holds a WordPress site, so nothing was uploaded.")
    print("Uploading to:", target or "(this login's own folder)")

    files = sorted(os.path.relpath(os.path.join(d, f), SITE)
                   for d, _, fs in os.walk(SITE) for f in fs if f != ".DS_Store")
    keep = [f for f in files if f in there]
    if keep:
        folder = os.path.join(BACKUP, time.strftime("%Y-%m-%d %H.%M.%S"))
        os.makedirs(folder)
        for f in keep:
            if ftp(target + f, "-o", os.path.join(folder, f)).returncode:
                sys.exit(f"Could not save a copy of the old {f}, so nothing was uploaded.")
        print("Old copies saved in:", folder)
    for i, f in enumerate(files, 1):
        r = ftp(target + f, "--ftp-create-dirs", "-T", os.path.join(SITE, f))
        if r.returncode:
            sys.exit(f"Stopped at {f}: " + r.stderr.decode(errors="replace").strip())
        print(f"  {i}/{len(files)} {f}")
    print("All files uploaded.")


if __name__ == "__main__":
    try:
        main()
    except (KeyboardInterrupt, EOFError):
        sys.exit("\nStopped.")
