import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useNavigate, useRouteContext } from "@tanstack/react-router";
import { useForm } from "react-hook-form";
import { NewArticle, type Article } from "@repo/contract";
import { Button, Form, Input, Tag, TagList } from "@repo/ui";
import apiClient from "#/api/client";
import { FormErrors, FormLayout } from "./form-layout";

export function ArticleEditor({ article }: { article?: Article }) {
  const { user, authState } = useRouteContext({ from: "__root__" });
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [tags, setTags] = useState(article?.tagList ?? []);
  const [tagInput, setTagInput] = useState("");
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(NewArticle),
    defaultValues: {
      title: article?.title ?? "",
      description: article?.description ?? "",
      body: article?.body ?? "",
      tagList: [],
    },
  });

  function getTags() {
    return [
      ...new Set([
        ...tags,
        ...tagInput
          .split(",")
          .map((tag) => tag.trim())
          .filter(Boolean),
      ]),
    ];
  }

  const save = useMutation({
    mutationFn: ({ data, token }: { data: NewArticle; token: string }) =>
      article
        ? apiClient.articles.update(article.slug, data, token)
        : apiClient.articles.create(data, token),
    onSuccess: async (result, { token }) => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["articles"] }),
        queryClient.invalidateQueries({ queryKey: ["tags"] }),
        queryClient.invalidateQueries({ queryKey: ["article"] }),
      ]);
      queryClient.setQueryData(["article", token, result.article.slug], result);
      await navigate({ to: "/article/$slug", params: { slug: result.article.slug } });
    },
  });

  return (
    <FormLayout page="editor" title={article ? "Edit article" : "New article"}>
      <p>Articles appear in the feed after moderation.</p>
      <FormErrors
        messages={[
          save.error?.message,
          errors.title?.message,
          errors.description?.message,
          errors.body?.message,
          authState === "unavailable" ? "The editor is temporarily unavailable." : undefined,
        ]}
      />
      <Form
        onSubmit={handleSubmit((data) => {
          if (user) save.mutate({ data: { ...data, tagList: getTags() }, token: user.token });
        })}
        footer={
          <Button
            className="pull-xs-right"
            kind="primary"
            size="lg"
            filled
            type="submit"
            disabled={!user || save.isPending}
          >
            Publish Article
          </Button>
        }
      >
        <fieldset className="form-group">
          <Input
            className="form-control form-control-lg"
            placeholder="Article Title"
            aria-label="Article Title"
            {...register("title")}
          />
        </fieldset>
        <fieldset className="form-group">
          <Input
            className="form-control"
            placeholder="What's this article about?"
            aria-label="Article description"
            {...register("description")}
          />
        </fieldset>
        <fieldset className="form-group">
          <textarea
            className="form-control"
            rows={8}
            placeholder="Write your article (in markdown)"
            aria-label="Article body"
            {...register("body")}
          />
        </fieldset>
        <fieldset className="form-group">
          <Input
            className="form-control"
            placeholder="Enter tags"
            aria-label="Tags"
            value={tagInput}
            onChange={(event) => setTagInput(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter") {
                event.preventDefault();
                setTags(getTags());
                setTagInput("");
              }
            }}
          />
          <TagList>
            {tags.map((tag) => (
              <Tag
                key={tag}
                label={
                  <>
                    <button
                      type="button"
                      className="remove-tag"
                      aria-label={"Remove tag " + tag}
                      onClick={() => setTags(tags.filter((item) => item !== tag))}
                    >
                      <i className="ion-close-round" aria-hidden="true">
                        ×
                      </i>
                    </button>
                    {tag}
                  </>
                }
              />
            ))}
          </TagList>
        </fieldset>
      </Form>
    </FormLayout>
  );
}
