import React from "react";
import {Copy, ExternalLink} from "lucide-react";
import {publicPageUrl} from "../Api/CustomPageApi.jsx";
import {copyText} from "../utils/clipboard.js";

/** Sahifa havolasi: nusxalash va saytda ochish tugmalari bilan */
function PageLink({slug, compact = false}) {
    const url = publicPageUrl(slug);
    const btn = "inline-flex items-center gap-1.5 rounded-md border text-sm transition-colors";
    return (
        <div className={`flex items-center gap-2 ${compact ? "" : "flex-wrap"}`}>
            {!compact && (
                <code className="min-w-0 flex-1 truncate rounded-md border border-gray-200 bg-gray-50 px-3 py-2 text-sm text-gray-700" title={url}>
                    {url}
                </code>
            )}
            <button
                type="button"
                onClick={() => copyText(url)}
                title={`Nusxalash: ${url}`}
                className={`${btn} border-[#25a194] bg-[#25a194] px-3 py-1.5 text-white hover:bg-[#1c7f73]`}
            >
                <Copy className="h-4 w-4"/>
                {compact ? "Nusxalash" : "Havolani nusxalash"}
            </button>
            <a
                href={url}
                target="_blank"
                rel="noreferrer"
                title="Saytda ochish"
                className={`${btn} border-gray-200 px-2.5 py-1.5 text-gray-600 hover:bg-gray-50`}
            >
                <ExternalLink className="h-4 w-4"/>
                {!compact && "Ochish"}
            </a>
        </div>
    );
}

export default PageLink;
