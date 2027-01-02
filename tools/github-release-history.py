"""Snapshot all published release descriptions, verbatim, for the offline app."""
import argparse
import json
import os
import re
import time
from pathlib import Path
from urllib.request import Request, urlopen
from urllib.error import URLError, HTTPError

def records_from_pages(pages):
    by_id = {}
    for page in pages:
        if not isinstance(page, list):
            raise ValueError("GitHub release response is not a list")
        for row in page:
            if not isinstance(row, dict) or row.get("draft") or not row.get("published_at"):
                continue
            tag = row.get("tag_name")
            if not isinstance(tag, str) or not tag or not isinstance(row.get("id"), int):
                raise ValueError("GitHub release is missing its identity")
            body = row.get("body")
            if body is not None and not isinstance(body, str):
                raise ValueError("GitHub release body has an unexpected type")
            title = row.get("name") or tag
            if not isinstance(title, str):
                raise ValueError("GitHub release name has an unexpected type")
            by_id[row["id"]] = {"tag": tag, "title": title, "date": row["published_at"], "body": body or "", "prerelease": bool(row.get("prerelease"))}
    return [row for _,row in sorted(by_id.items(), key=lambda pair:(pair[1]["date"],pair[0]), reverse=True)]

def github_pages(repository, token="", opener=urlopen):
    if not re.fullmatch(r"[A-Za-z0-9_.-]+/[A-Za-z0-9_.-]+",repository) or any(x in (".","..") for x in repository.split("/")):
        raise ValueError("Expected a GitHub owner/repository")
    headers={"Accept":"application/vnd.github+json","X-GitHub-Api-Version":"2022-11-28","User-Agent":"Arcana-Companion-release-history"}
    if token:
        headers["Authorization"]="Bearer "+token
    page=1
    while True:
        request=Request(f"https://api.github.com/repos/{repository}/releases?per_page=100&page={page}",headers=headers)
        for attempt in range(3):
            try:
                with opener(request,timeout=30) as response:
                    data=json.load(response)
                break
            except (URLError, HTTPError, TimeoutError) as exc:
                if attempt==2 or isinstance(exc,HTTPError) and exc.code not in (429,500,502,503,504):
                    raise
                time.sleep(2*(attempt+1))
        if not isinstance(data,list):
            raise ValueError("GitHub release response is not a list")
        yield data
        if len(data)<100:
            break
        page+=1

def snapshot(releases,version):
    if version and not any(r["tag"].removeprefix("v")==version.removeprefix("v") and not r["prerelease"] for r in releases):
        raise ValueError("The published production release was not present in GitHub Release history")
    return {"schema":1,"version":version.removeprefix("v"),"releases":releases}

def write_snapshot(path,data):
    script="/* Published GitHub Release descriptions. Generated at deployment. */\nwindow.ARCANA_RELEASE_HISTORY="+json.dumps(data,ensure_ascii=True,separators=(",",":"))+";\n"
    if len(script.encode("utf-8"))>25*1024*1024:
        raise ValueError("GitHub release history exceeds the offline asset size limit")
    path.write_text(script,encoding="utf-8")

def main():
    p=argparse.ArgumentParser()
    p.add_argument("output",type=Path)
    p.add_argument("--repository",required=True)
    p.add_argument("--version",required=True)
    args=p.parse_args()
    releases=records_from_pages(github_pages(args.repository,os.environ.get("GH_TOKEN","")))
    write_snapshot(args.output,snapshot(releases,args.version))
    print(f"Bundled {len(releases)} published GitHub Release descriptions.")

if __name__=="__main__":
    main()
