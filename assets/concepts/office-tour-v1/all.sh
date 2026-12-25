cd "$(dirname "$0")"
# Without this limit the renderer takes 2 GB more than it needs.
export CYCLES_CONCURRENT_STATES_MIN=262144 CYCLES_CONCURRENT_STATES_MAX=1048576
run() { env/b/bin/python -u render.py $1 $2 frames/$2 $3 2>&1 | grep --line-buffered -E "^key|^film|^jobs|Error" >> frames/log-$2.txt; }
for s in ${@:-wide tall}; do run keys $s 18; run depth $s 1; done
