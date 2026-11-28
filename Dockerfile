FROM ruby:4.0.9
# Which of DevDocs' own docs to download into the image: --default (a handful, quick),
# --all (every doc; slow and large), or a list of slugs (e.g. "css html javascript").
# Docs added by doc pack are added in the browser and need none of these.
# docker build --build-arg DOCS=--all -t devdocs-custom .
ARG DOCS=--default
ENV LANG=C.UTF-8
ENV ENABLE_SERVICE_WORKER=true

WORKDIR /devdocs

RUN apt-get update && \
    apt-get -y install git nodejs libcurl4 libarchive-tools webp && \
    gem install bundler && \
    rm -rf /var/lib/apt/lists/*

COPY Gemfile Gemfile.lock Rakefile /devdocs/

RUN bundle config set path.system true && \
    bundle install && \
    rm -rf ~/.gem /root/.bundle/cache /usr/local/bundle/cache

COPY . /devdocs

RUN thor docs:download $DOCS && \
    thor assets:compile && \
    rm -rf /tmp

EXPOSE 9292
CMD rackup -o 0.0.0.0
