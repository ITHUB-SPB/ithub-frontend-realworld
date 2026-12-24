import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { NewArticle, type Article } from "@repo/contract";
import { Button, Tag } from "@repo/ui";
import api from "../api/client";
import { Errors, FormPage } from "./forms";
export function Editor({ token, article }: { token: string; article?: Article }) {
  const navigate = useNavigate(),
    cache = useQueryClient();
  const { register, handleSubmit, formState, setValue, watch } = useForm<NewArticle>({
    resolver: zodResolver(NewArticle),
    defaultValues: {
      title: article?.title ?? "",
      description: article?.description ?? "",
      body: article?.body ?? "",
      tagList: article?.tagList ?? [],
    },
  });
  const tags = watch("tagList");
  const [draft, setDraft] = useState("");
  const addTags = () => {
    const result = [
      ...new Set([
        ...tags,
        ...draft
          .split(",")
          .map((t) => t.trim())
          .filter(Boolean),
      ]),
    ];
    setValue("tagList", result);
    setDraft("");
    return result;
  };
  const save = useMutation({
    mutationFn: (data: NewArticle) =>
      article ? api.articles.update(article.slug, data, token) : api.articles.create(data, token),
    onSuccess: async (result) => {
      cache.setQueryData(["article", result.article.slug, token], result);
      await Promise.all(
        ["articles", "tags", "drafts"].map((key) => cache.invalidateQueries({ queryKey: [key] })),
      );
      return navigate({ to: "/article/$slug", params: { slug: result.article.slug } });
    },
  });
  return (
    <FormPage kind="editor" title={article ? "Edit Article" : "New Article"}>
      <Errors fields={formState.errors} error={save.error} />
      <form onSubmit={handleSubmit((data) => save.mutate({ ...data, tagList: addTags() }))}>
        <input
          className="form-control form-control-lg"
          placeholder="Article Title"
          {...register("title")}
        />
        <input
          className="form-control"
          placeholder="What's this article about?"
          {...register("description")}
        />
        <textarea
          className="form-control"
          rows={8}
          placeholder="Write your article (in markdown)"
          {...register("body")}
        />
        <input
          className="form-control"
          placeholder="Enter tags"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === ",") {
              e.preventDefault();
              addTags();
            }
          }}
        />
        <div className="tag-list">
          {tags.map((tag) => (
            <Tag key={tag}>
              <button
                type="button"
                aria-label={"Remove " + tag}
                onClick={() =>
                  setValue(
                    "tagList",
                    tags.filter((t) => t !== tag),
                  )
                }
              >
                <i aria-hidden="true">×</i>
              </button>{" "}
              {tag}
            </Tag>
          ))}
        </div>
        <Button kind="primary" size="lg" filled type="submit" disabled={save.isPending}>
          Publish Article
        </Button>
      </form>
    </FormPage>
  );
}
