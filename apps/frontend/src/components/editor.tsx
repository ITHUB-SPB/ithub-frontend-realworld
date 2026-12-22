import { useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { NewArticle, type Article, type UpdateArticle } from "@repo/contract";
import { Button, TagList, tagClassName } from "@repo/ui";
import apiClient from "#/api/client";
import { Errors } from "./errors";

export function Editor({ token, article }: { token: string; article?: Article }) {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [tag, setTag] = useState("");
  const {
    register,
    handleSubmit,
    control,
    setValue,
    formState: { errors },
  } = useForm<NewArticle>({
    resolver: zodResolver(NewArticle),
    defaultValues: {
      title: article?.title ?? "",
      description: article?.description ?? "",
      body: article?.body ?? "",
      tagList: article?.tagList ?? [],
    },
  });
  const tags = useWatch({ control, name: "tagList" });
  const tagsWithInput = () => [
    ...new Set([
      ...tags,
      ...tag
        .split(",")
        .map((part) => part.trim())
        .filter(Boolean),
    ]),
  ];
  const mutation = useMutation({
    mutationFn: (data: NewArticle) => {
      if (!article) return apiClient.articles.create(data, token);
      const update: UpdateArticle = {
        title: data.title,
        description: data.description,
        body: data.body,
      };
      return apiClient.articles.update(article.slug, update, token);
    },
    onSuccess: async (result) => {
      if (article && article.slug !== result.article.slug) {
        queryClient.removeQueries({ queryKey: ["article", article.slug] });
      }
      queryClient.setQueryData(["article", result.article.slug, token], result);
      await queryClient.invalidateQueries({ queryKey: ["articles"] });
      await navigate({ to: "/article/$slug", params: { slug: result.article.slug } });
    },
  });

  return (
    <div className="editor-page">
      <div className="container page">
        <div className="row">
          <div className="col-md-10 offset-md-1 col-xs-12">
            <Errors
              messages={[
                mutation.error?.message,
                errors.title?.message,
                errors.description?.message,
                errors.body?.message,
              ]}
            />
            <form
              onSubmit={handleSubmit((data) =>
                mutation.mutate({ ...data, tagList: tagsWithInput() }),
              )}
            >
              <fieldset className="form-group">
                <input
                  className="form-control form-control-lg"
                  placeholder="Article Title"
                  {...register("title")}
                />
              </fieldset>
              <fieldset className="form-group">
                <input
                  className="form-control"
                  placeholder="What's this article about?"
                  {...register("description")}
                />
              </fieldset>
              <fieldset className="form-group">
                <textarea
                  className="form-control"
                  rows={8}
                  placeholder="Write your article (in markdown)"
                  {...register("body")}
                />
              </fieldset>
              <fieldset className="form-group">
                {article ? (
                  <TagList tags={tags} />
                ) : (
                  <>
                    <input
                      className="form-control"
                      placeholder="Enter tags"
                      value={tag}
                      onChange={(event) => setTag(event.target.value)}
                      onKeyDown={(event) => {
                        if (event.key !== "Enter" && event.key !== ",") return;
                        event.preventDefault();
                        setValue("tagList", tagsWithInput());
                        setTag("");
                      }}
                    />
                    <TagList>
                      {tags.map((name) => (
                        <li key={name}>
                          <button
                            type="button"
                            className={tagClassName}
                            aria-label={`Remove tag ${name}`}
                            onClick={() =>
                              setValue(
                                "tagList",
                                tags.filter((value) => value !== name),
                              )
                            }
                          >
                            <i className="ion-close-round" />
                            {name}
                          </button>
                        </li>
                      ))}
                    </TagList>
                  </>
                )}
              </fieldset>
              <Button
                type="submit"
                kind="primary"
                size="lg"
                filled
                className="pull-xs-right"
                disabled={mutation.isPending}
              >
                Publish Article
              </Button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
