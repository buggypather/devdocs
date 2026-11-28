require 'open-uri'
require 'securerandom'
require 'tmpdir'

module Docs
  # Downloads and unpacks the archives holding the documentation files, the
  # latter by shelling out to bsdtar. bsdtar reads zip archives as well as
  # tarballs and extracts a directory out of either, which is why it's required
  # over tar and unzip. (This used to be the job of the unix_utils gem, which
  # wraps those commands but hasn't seen a release since 2012 and doesn't know
  # about xz.)
  module Archive
    extend self

    # Downloads a url into a temporary file and returns its path. The name of
    # the file is preserved, as bsdtar relies on its extension.
    def download(url)
      path = File.join(Dir.tmpdir, "devdocs-#{SecureRandom.hex(4)}-#{filename(url)}")
      URI.open(url) { |response| IO.copy_stream(response, path) }
      path
    rescue OpenURI::HTTPError => error
      FileUtils.rm_f(path) if path
      raise SetupError, %(Failed to download "#{url}": #{error.message})
    rescue
      FileUtils.rm_f(path) if path
      raise
    end

    # Unpacks the contents of an archive into destination, replacing it. Pass a
    # directory inside the archive to unpack that one alone, without its
    # parents. Nothing is left behind when the archive can't be unpacked.
    def unpack(archive, destination, directory: nil)
      FileUtils.rm_rf(destination)
      FileUtils.mkpath(destination)

      argv = [tar, '-xf', archive, '-C', destination]
      # The components of the directory are stripped from every member that's
      # extracted, so that its contents end up at the root of destination.
      argv.push("--strip-components=#{directory.count('/') + 1}", directory) if directory
      run(*argv)
    rescue
      FileUtils.rm_rf(destination)
      raise
    end

    # Packs the contents of a directory into a gzipped tarball.
    def pack(directory, archive)
      run tar, '-czf', archive, '-C', directory, '.'
    end

    # bsdtar's name: Windows (10 and later) ships it as tar.exe, so that's used
    # there when there's no bsdtar.
    def tar
      @tar ||= if Gem.win_platform? && !on_path?('bsdtar')
        'tar'
      else
        'bsdtar'
      end
    end

    private

    def on_path?(command)
      exts = Gem.win_platform? ? ENV.fetch('PATHEXT', '.EXE').split(';') : ['']
      ENV.fetch('PATH', '').split(File::PATH_SEPARATOR).any? do |dir|
        exts.any? { |ext| File.executable?(File.join(dir, "#{command}#{ext}")) }
      end
    end

    def filename(url)
      File.basename(URL.parse(url).path.to_s).presence || 'archive'
    end

    def run(*argv)
      return if system(*argv)
      # 127 is what the failure to run the command itself looks like.
      raise SetupError, %(#{argv.first} is required to unpack the documentation archives (bsdtar; on Windows, the tar.exe that comes with Windows 10 and later).) if $?.nil? || $?.exitstatus == 127
      raise SetupError, %(Command failed: #{argv.join(' ')})
    end
  end
end
