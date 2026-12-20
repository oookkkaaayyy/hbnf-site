"""Fail-closed metadata-only reuse of a known private Drive artifact.
The caller retrieves fresh metadata through its authorized connector.
No credentials, network requests, or uploads are performed here.
"""
def reusable(metadata, *, file_id, folder_id, sha256, size):
    permissions = metadata.get("permissions") or []
    return (
        metadata.get("id") == file_id
        and metadata.get("parent_ids") == [folder_id]
        and metadata.get("sha256_checksum") == sha256
        and str(metadata.get("size")) == str(size)
        and metadata.get("shared") is False
        and len(permissions) == 1
        and permissions[0].get("type") == "user"
        and permissions[0].get("role") == "owner"
    )
